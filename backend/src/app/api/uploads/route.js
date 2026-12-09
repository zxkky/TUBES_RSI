import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { requireAuth } from '@/lib/auth';
import { fail, ok } from '@/lib/http';

const UPLOAD_ROOT = path.join(process.cwd(), 'uploads');
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
  'video/mp4': 'mp4',
  'video/webm': 'webm'
};

export async function POST(req) {
  const { errorResponse } = await requireAuth(req);
  if (errorResponse) return errorResponse;

  let formData;
  try {
    formData = await req.formData();
  } catch {
    return fail('Request upload harus menggunakan multipart/form-data.', 'INVALID_MULTIPART', 400);
  }

  const file = formData.get('file');
  const purposeRaw = String(formData.get('purpose') || 'file').replace(/[^a-zA-Z0-9_-]/g, '');
  const purpose = purposeRaw.slice(0, 24) || 'file';

  if (!file || typeof file.arrayBuffer !== 'function') {
    return fail('File tidak ditemukan pada field "file".', 'MISSING_FILE', 400);
  }

  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return fail(
      'Tipe file tidak didukung. Gunakan JPG, PNG, WEBP, GIF, PDF, MP4, atau WEBM.',
      'INVALID_FILE_TYPE',
      400
    );
  }

  if (file.size > MAX_BYTES) {
    return fail('Ukuran file maksimal 5 MB.', 'FILE_TOO_LARGE', 400);
  }

  await fs.mkdir(UPLOAD_ROOT, { recursive: true });
  const filename = `${purpose}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const destPath = path.join(UPLOAD_ROOT, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(destPath, buffer);

  return ok(
    {
      url: `/uploads/${filename}`,
      filename,
      mimeType: file.type,
      size: file.size
    },
    201
  );
}
