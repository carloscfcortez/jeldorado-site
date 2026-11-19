import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/server/auth/token';

/**
 * Checagem otimista de sessão para o painel e para a API do admin.
 * A validação definitiva (usuário ainda existe) acontece nas rotas e no layout.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith('/api/admin')) {
    return session
      ? NextResponse.next()
      : NextResponse.json({ message: 'Não autorizado.' }, { status: 401 });
  }

  if (pathname === '/admin/login') {
    return session ? NextResponse.redirect(new URL('/admin', request.url)) : NextResponse.next();
  }

  if (!session) {
    const url = new URL('/admin/login', request.url);
    url.searchParams.set('next', pathname + search);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
