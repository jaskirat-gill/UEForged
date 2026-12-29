import { NextResponse, type NextRequest } from 'next/server'
import { AFFILIATE_CODE_RE, AFFILIATE_COOKIE, normalizeAffiliateCode } from './lib/affiliateCode'

/** Remembers the affiliate from a ?ref=CODE link for 30 days. The code is checked when it is used. */
export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  const code = normalizeAffiliateCode(request.nextUrl.searchParams.get('ref'))
  if (AFFILIATE_CODE_RE.test(code)) {
    response.cookies.set(AFFILIATE_COOKIE, code, {
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    })
  }
  return response
}

export const config = {
  matcher: [{ source: '/((?!api|admin|_next).*)', has: [{ type: 'query', key: 'ref' }] }],
}
