import { describe, it, expect } from 'vitest';
import {
  createSessionToken,
  credentialsMatch,
  isAuthenticated,
  readCookie,
  sessionCookie,
  verifySessionToken,
  SESSION_MAX_AGE_SECONDS,
} from '../api/_lib/auth.js';

const env = { ADMIN_USERNAME: 'joel', ADMIN_PASSWORD: 'correct horse battery staple' };

describe('credentialsMatch', () => {
  it('requires both username and password to match', () => {
    expect(credentialsMatch('joel', env.ADMIN_PASSWORD, env)).toBe(true);
    expect(credentialsMatch('joel', 'wrong', env)).toBe(false);
    expect(credentialsMatch('other', env.ADMIN_PASSWORD, env)).toBe(false);
    expect(credentialsMatch(undefined, undefined, env)).toBe(false);
  });
});

describe('session tokens', () => {
  it('accepts a freshly issued token', () => {
    expect(verifySessionToken(createSessionToken(env), env)).toBe(true);
  });

  it('rejects an expired token', () => {
    const issued = Date.now();
    const token = createSessionToken(env, issued);
    const later = issued + (SESSION_MAX_AGE_SECONDS + 5) * 1000;
    expect(verifySessionToken(token, env, later)).toBe(false);
  });

  it('rejects a tampered expiry or signature', () => {
    const [expires, signature] = createSessionToken(env).split('.');
    expect(verifySessionToken(`${Number(expires) + 99999}.${signature}`, env)).toBe(false);
    expect(verifySessionToken(`${expires}.${signature}x`, env)).toBe(false);
    expect(verifySessionToken('garbage', env)).toBe(false);
    expect(verifySessionToken(undefined, env)).toBe(false);
  });

  it('invalidates tokens when the password changes', () => {
    const token = createSessionToken(env);
    expect(verifySessionToken(token, { ...env, ADMIN_PASSWORD: 'new password' })).toBe(false);
  });
});

describe('request helpers', () => {
  it('reads a named cookie from the header', () => {
    const request = new Request('https://example.com', { headers: { cookie: 'a=1; admin_session=abc; b=2' } });
    expect(readCookie(request, 'admin_session')).toBe('abc');
    expect(readCookie(request, 'missing')).toBeNull();
  });

  it('authenticates only requests carrying a valid session cookie', () => {
    const token = createSessionToken(env);
    const good = new Request('https://example.com', { headers: { cookie: `admin_session=${token}` } });
    const bad = new Request('https://example.com', { headers: { cookie: 'admin_session=nope' } });
    expect(isAuthenticated(good, env)).toBe(true);
    expect(isAuthenticated(bad, env)).toBe(false);
    expect(isAuthenticated(good, {})).toBe(false);
  });

  it('issues a hardened cookie', () => {
    const cookie = sessionCookie('token');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');
  });
});
