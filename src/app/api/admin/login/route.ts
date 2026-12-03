import { cookies } from 'next/headers';
import { ADMIN_COOKIE, adminSessionToken, isValidAdminPassword } from '@/lib/admin-auth';

const TWELVE_HOURS_IN_SECONDS = 60 * 60 * 12;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const password =
    body && typeof body === 'object' ? (body as Record<string, unknown>).password : undefined;
  const token = adminSessionToken();
  if (typeof password !== 'string' || !token || !isValidAdminPassword(password)) {
    return Response.json({ error: 'Incorrect password.' }, { status: 401 });
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: TWELVE_HOURS_IN_SECONDS,
  });
  return Response.json({ ok: true });
}
