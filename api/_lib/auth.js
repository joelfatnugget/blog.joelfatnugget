import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'admin_session';
export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

function sha256(value) {
  return createHash('sha256').update(String(value ?? '')).digest();
}

// Hashing first gives equal-length buffers, so the comparison is constant time.
export function safeEqual(a, b) {
  return timingSafeEqual(sha256(a), sha256(b));
}

export function isConfigured(env) {
  return Boolean(env.ADMIN_USERNAME && env.ADMIN_PASSWORD);
}

// Both fields are always compared so a wrong username and a wrong password take the same time.
export function credentialsMatch(username, password, env) {
  const userOk = safeEqual(username, env.ADMIN_USERNAME);
  const passOk = safeEqual(password, env.ADMIN_PASSWORD);
  return userOk && passOk;
}

// The signing key derives from the credentials, so changing either one signs everyone out.
function sign(payload, env) {
  const key = sha256(`${env.ADMIN_USERNAME}:${env.ADMIN_PASSWORD}`);
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function createSessionToken(env, now = Date.now()) {
  const expires = String(Math.floor(now / 1000) + SESSION_MAX_AGE_SECONDS);
  return `${expires}.${sign(expires, env)}`;
}

export function verifySessionToken(token, env, now = Date.now()) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [expires, signature] = parts;
  if (!/^\d+$/.test(expires)) return false;

  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(expires, env));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;

  return Number(expires) > Math.floor(now / 1000);
}

export function readCookie(request, name) {
  const header = request.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      return part.slice(index + 1).trim();
    }
  }
  return null;
}

export function isAuthenticated(request, env) {
  if (!isConfigured(env)) return false;
  return verifySessionToken(readCookie(request, SESSION_COOKIE), env);
}

export function sessionCookie(token, maxAgeSeconds = SESSION_MAX_AGE_SECONDS) {
  return [
    `${SESSION_COOKIE}=${token}`,
    'HttpOnly',
    'Secure',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
  ].join('; ');
}
