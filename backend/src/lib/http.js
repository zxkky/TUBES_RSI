import { NextResponse } from 'next/server';

export function ok(data, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(error, code = 'BAD_REQUEST', status = 400, details) {
  const payload = { error, code };
  if (details !== undefined) payload.details = details;
  return NextResponse.json(payload, { status });
}

export async function parseBody(req, schema) {
  let raw;
  try {
    raw = await req.json();
  } catch {
    return {
      data: null,
      errorResponse: fail('Body request harus berupa JSON yang valid.', 'INVALID_JSON', 400)
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const pathLabel = firstIssue?.path?.length ? `${firstIssue.path.join('.')}: ` : '';
    return {
      data: null,
      errorResponse: fail(
        `${pathLabel}${firstIssue?.message || 'Input tidak valid.'}`,
        'VALIDATION_ERROR',
        400,
        parsed.error.flatten().fieldErrors
      )
    };
  }

  return { data: parsed.data, errorResponse: null };
}

export function getClientIp(req) {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

export function safeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    division: user.division || null,
    phone: user.phone || '',
    storeName: user.storeName || null,
    joinedAt: user.joinedAt
  };
}
