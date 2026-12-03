import { createHash, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE = 'teacher_admin';

const digest = (value: string) => createHash('sha256').update(value).digest();

export function adminSessionToken() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return digest(`teacher-admin:${password}`).toString('hex');
}

export function isValidAdminPassword(candidate: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  return timingSafeEqual(digest(candidate), digest(password));
}

export function isAdminToken(token: string | undefined) {
  const expected = adminSessionToken();
  if (!expected || !token || token.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}
