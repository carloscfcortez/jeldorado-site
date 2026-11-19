/**
 * Assinatura/verificação do token de sessão (JWT HS256).
 * Sem dependências de `next/headers` para poder ser usado no proxy.
 */
import { jwtVerify, SignJWT } from 'jose';

export const SESSION_COOKIE = 'jel_admin_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

export type Session = { userId: number; name: string; email: string };

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET ausente ou muito curta (mínimo 32 caracteres).');
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(session: Session) {
  return new SignJWT({ name: session.name, email: session.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(session.userId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId)) return null;
    return { userId, name: String(payload.name ?? ''), email: String(payload.email ?? '') };
  } catch {
    return null;
  }
}
