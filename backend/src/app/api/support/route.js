import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    supportMessages: db.supportMessages,
    discussions: db.discussions,
    complaints: db.complaints,
    reviews: db.reviews
  });
}

export async function POST(req) {
  const body = await req.json();
  const db = readDb();

  if (body.type === 'chat') {
    const msg = {
      id: `MSG-${Date.now()}`,
      sender: body.sender || 'Ayu Pratiwi',
      role: body.role || 'pembeli',
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
      text: body.text
    };
    db.supportMessages.push(msg);
    writeDb(db);
    return NextResponse.json({ message: msg }, { status: 201 });
  }

  if (body.type === 'discussion') {
    const disc = {
      id: `DSC-${Date.now()}`,
      productId: body.productId || 'PRD-001',
      productName: body.productName || 'Earbuds Pro 2',
      user: body.user || 'Ayu Pratiwi',
      date: '08 Des 2026',
      question: body.question,
      reply: ''
    };
    db.discussions.unshift(disc);
    writeDb(db);
    return NextResponse.json({ discussion: disc }, { status: 201 });
  }

  if (body.type === 'reply-discussion') {
    const idx = db.discussions.findIndex((d) => d.id === body.id);
    if (idx < 0) return NextResponse.json({ error: 'Diskusi tidak ditemukan' }, { status: 404 });
    db.discussions[idx].reply = `MESGo Official: ${body.reply}`;
    writeDb(db);
    return NextResponse.json({ discussion: db.discussions[idx] });
  }

  if (body.type === 'complaint') {
    const cmp = {
      id: `CMP-${String(160 + db.complaints.length)}`,
      orderId: body.orderId,
      customer: body.customer || 'Ayu Pratiwi',
      issue: body.issue || 'Produk bermasalah',
      detail: body.detail || '',
      status: 'Baru',
      priority: 'Tinggi',
      agent: 'Dina Sari',
      attachments: body.attachments || ['foto-bukti.jpg', 'video-unboxing.mp4'],
      refundAmount: Number(body.refundAmount || 0)
    };
    db.complaints.unshift(cmp);
    const ord = db.orders.find((o) => o.id === body.orderId);
    if (ord) ord.status = 'Komplain';
    writeDb(db);
    return NextResponse.json({ complaint: cmp }, { status: 201 });
  }

  if (body.type === 'decide-complaint') {
    const idx = db.complaints.findIndex((c) => c.id === body.id);
    if (idx < 0) return NextResponse.json({ error: 'Tiket tidak ditemukan' }, { status: 404 });
    db.complaints[idx].status = body.status || 'Disetujui Retur';
    writeDb(db);
    return NextResponse.json({ complaint: db.complaints[idx] });
  }

  if (body.type === 'review') {
    const rev = {
      id: `REV-${Date.now()}`,
      orderId: body.orderId || 'TK-261013-0188',
      productName: body.productName || 'Smart Watch Series 8',
      user: body.user || 'Ayu Pratiwi',
      rating: Number(body.rating || 5),
      comment: body.comment || 'Produk sangat memuaskan.',
      date: '08 Des 2026'
    };
    db.reviews.unshift(rev);
    writeDb(db);
    return NextResponse.json({ review: rev }, { status: 201 });
  }

  return NextResponse.json({ error: 'Tipe aksi tidak dikenali' }, { status: 400 });
}
