import { SignJWT, jwtVerify } from 'jose';
import prisma from './db';
import { fail, safeUser } from './http';

export const SESSION_COOKIE_NAME = 'mesgo_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7;

function getJwtSecret() {
  const raw = process.env.JWT_SECRET;
  if (!raw || raw.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable must be configured.');
    }
    return new TextEncoder().encode('mesgo-dev-fallback-secret-key-min-32-chars');
  }
  return new TextEncoder().encode(raw);
}

export async function signSessionToken(user) {
  return new SignJWT({
    id: user.id,
    role: user.role,
    division: user.division || null
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SEC}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload?.id || !payload?.role) return null;
    return payload;
  } catch {
    return null;
  }
}

export function attachSessionCookie(res, token) {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC
  });
  return res;
}

export function clearSessionCookie(res) {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  });
  return res;
}

export async function getSessionUser(req) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      division: true,
      phone: true,
      storeName: true,
      joinedAt: true
    }
  });
  return safeUser(user);
}

export async function requireAuth(req, roles = [], divisions = []) {
  const user = await getSessionUser(req);
  if (!user) {
    return {
      user: null,
      errorResponse: fail('Autentikasi diperlukan. Silakan masuk terlebih dahulu.', 'UNAUTHORIZED', 401)
    };
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return {
      user: null,
      errorResponse: fail('Peran akun Anda tidak diizinkan mengakses resource ini.', 'FORBIDDEN', 403)
    };
  }

  if (user.role === 'internal' && divisions.length > 0 && !divisions.includes(user.division)) {
    return {
      user: null,
      errorResponse: fail(
        `Akses dibatasi untuk divisi: ${divisions.join(', ')}.`,
        'FORBIDDEN_DIVISION',
        403
      )
    };
  }

  return { user, errorResponse: null };
}
