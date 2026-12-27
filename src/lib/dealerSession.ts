import { cookies } from 'next/headers'
import type { getPayload } from 'payload'
import { generatePayloadCookie } from 'payload/shared'

/** Signs the browser in as a dealer by setting Payload's auth cookie. */
export async function setDealerSessionCookie(
  payload: Awaited<ReturnType<typeof getPayload>>,
  token: string,
): Promise<void> {
  const cookie = generatePayloadCookie({
    collectionAuthConfig: payload.collections.dealers.config.auth,
    cookiePrefix: payload.config.cookiePrefix,
    token,
    returnCookieAsObject: true,
  })
  ;(await cookies()).set(cookie.name, cookie.value ?? '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: cookie.expires ? new Date(cookie.expires) : undefined,
  })
}
