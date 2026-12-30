import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const localePattern = /^\/(en|ko)(\/.*)?$/;

export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(localePattern);
  if (!match) {
    const savedLocale = request.cookies.get('comeback-note-locale')?.value;
    if (savedLocale === 'en' || savedLocale === 'ko') {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = `/${savedLocale}${request.nextUrl.pathname === '/' ? '' : request.nextUrl.pathname}`;
      return NextResponse.redirect(redirectUrl);
    }
    return NextResponse.next();
  }

  const locale = match[1] as 'en' | 'ko';
  const pathname = match[2] || '/';
  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = pathname;
  const response = NextResponse.rewrite(rewriteUrl);
  response.cookies.set('comeback-note-locale', locale, { path: '/', maxAge: 31536000, sameSite: 'lax' });
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
};
