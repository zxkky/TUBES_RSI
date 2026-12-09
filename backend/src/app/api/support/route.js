import { z } from 'zod';
import prisma from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { fail, ok, parseBody } from '@/lib/http';

const chatSchema = z.object({
  action: z.literal('send-chat'),
  text: z.string().trim().min(1, 'Pesan tidak boleh kosong.').max(1500),
  orderId: z.string().optional().nullable(),
  targetUserId: z.string().optional().nullable()
});

const askDiscussionSchema = z.object({
  action: z.literal('ask-discussion'),
  productId: z.string().min(1),
  question: z.string().trim().min(3, 'Pertanyaan minimal 3 karakter.').max(1000)
});

const replyDiscussionSchema = z.object({
  action: z.literal('reply-discussion'),
  discussionId: z.string().min(1),
  answer: z.string().trim().min(3, 'Jawaban minimal 3 karakter.').max(1500)
});

const supportPostSchema = z.discriminatedUnion('action', [
  chatSchema,
  askDiscussionSchema,
  replyDiscussionSchema
]);

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const productId = searchParams.get('productId');

  if (type === 'discussions' && productId) {
    const discussions = await prisma.productDiscussion.findMany({
      where: { productId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    return ok({
      discussions: discussions.map((d) => ({
        ...d,
        authorName: d.user?.name || 'Pembeli'
      }))
    });
  }

  if (type === 'seller-discussions') {
    const { user, errorResponse } = await requireAuth(req, ['penjual']);
    if (errorResponse) return errorResponse;

    const discussions = await prisma.productDiscussion.findMany({
      where: { product: { sellerId: user.id } },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    return ok({
      discussions: discussions.map((d) => ({
        ...d,
        authorName: d.user?.name || 'Pembeli',
        productName: d.product?.name || d.productId
      }))
    });
  }

  const { user, errorResponse } = await requireAuth(req, ['pembeli', 'internal'], ['cs']);
  if (errorResponse) return errorResponse;

  const targetUserId = searchParams.get('userId');
  const msgWhere = user.role === 'pembeli' ? { userId: user.id } : targetUserId ? { userId: targetUserId } : {};

  const [messages, complaints, discussions] = await Promise.all([
    prisma.supportMessage.findMany({
      where: msgWhere,
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'asc' }
    }),
    prisma.complaint.findMany({
      where: user.role === 'pembeli' ? { userId: user.id } : {},
      include: {
        user: { select: { id: true, name: true } },
        order: { select: { id: true, status: true, total: true } }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.productDiscussion.findMany({
      where: user.role === 'pembeli' ? { userId: user.id } : {},
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
  ]);

  return ok({
    messages: messages.map((m) => ({
      ...m,
      threadUserName: m.user?.name || 'Pembeli',
      threadUserEmail: m.user?.email || ''
    })),
    complaints: complaints.map((c) => ({
      ...c,
      buyerName: c.user?.name || 'Pembeli'
    })),
    discussions: discussions.map((d) => ({
      ...d,
      authorName: d.user?.name || 'Pembeli',
      productName: d.product?.name || d.productId
    }))
  });
}

export async function POST(req) {
  const { data, errorResponse: bodyError } = await parseBody(req, supportPostSchema);
  if (bodyError) return bodyError;

  if (data.action === 'send-chat') {
    const { user, errorResponse } = await requireAuth(req, ['pembeli', 'internal'], ['cs']);
    if (errorResponse) return errorResponse;

    const threadUserId = user.role === 'pembeli' ? user.id : data.targetUserId;
    if (!threadUserId) {
      return fail('targetUserId pembeli wajib diisi oleh CS.', 'MISSING_TARGET_USER', 400);
    }

    const threadUser = await prisma.user.findUnique({ where: { id: threadUserId } });
    if (!threadUser || threadUser.role !== 'pembeli') {
      return fail('Thread pembeli tidak ditemukan.', 'NOT_FOUND', 404);
    }

    const msg = await prisma.supportMessage.create({
      data: {
        userId: threadUserId,
        senderId: user.id,
        senderRole: user.role === 'internal' ? 'cs' : 'pembeli',
        senderName: user.role === 'internal' ? `${user.name} (CS MESGo)` : user.name,
        orderId: data.orderId || null,
        text: data.text
      }
    });
    return ok({ message: msg }, 201);
  }

  if (data.action === 'ask-discussion') {
    const { user, errorResponse } = await requireAuth(req, ['pembeli']);
    if (errorResponse) return errorResponse;

    const product = await prisma.product.findUnique({ where: { id: data.productId } });
    if (!product) return fail('Produk tidak ditemukan.', 'NOT_FOUND', 404);

    const disc = await prisma.productDiscussion.create({
      data: {
        productId: product.id,
        userId: user.id,
        authorRole: 'pembeli',
        question: data.question
      },
      include: { user: { select: { id: true, name: true } } }
    });
    return ok({ discussion: { ...disc, authorName: disc.user?.name || user.name } }, 201);
  }

  // reply-discussion -> penjual ONLY on own product!
  const { user, errorResponse } = await requireAuth(req, ['penjual']);
  if (errorResponse) return errorResponse;

  const disc = await prisma.productDiscussion.findUnique({
    where: { id: data.discussionId },
    include: { product: true }
  });
  if (!disc) return fail('Diskusi tidak ditemukan.', 'NOT_FOUND', 404);
  if (disc.product.sellerId !== user.id) {
    return fail('Anda hanya dapat membalas diskusi produk milik toko Anda sendiri.', 'FORBIDDEN', 403);
  }

  const updated = await prisma.productDiscussion.update({
    where: { id: disc.id },
    data: {
      answer: data.answer,
      answeredById: user.id,
      answeredAt: new Date()
    }
  });
  return ok({ discussion: updated });
}
