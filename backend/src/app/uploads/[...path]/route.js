import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');
const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

export async function GET(_req, context) {
  const params = await context.params;
  const segments = Array.isArray(params?.path) ? params.path : [];
  if (segments.length === 0) {
    return NextResponse.json({ error: 'File tidak ditemukan.', code: 'NOT_FOUND' }, { status: 404 });
  }

  const target = path.resolve(UPLOAD_ROOT, ...segments);
  if (!target.startsWith(UPLOAD_ROOT + path.sep)) {
    return NextResponse.json({ error: 'Akses ditolak.', code: 'FORBIDDEN' }, { status: 403 });
  }

  try {
    const data = await fs.readFile(target);
    const ext = path.extname(target).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || 'application/octet-stream';
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400'
      }
    });
  } catch {
    return NextResponse.json({ error: 'File tidak ditemukan.', code: 'NOT_FOUND' }, { status: 404 });
  }
}
