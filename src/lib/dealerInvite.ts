import { createHash, randomBytes } from 'crypto'
import type { Payload } from 'payload'

/** How long an invite link works before it has to be sent again. */
export const INVITE_DAYS = 14

export const normalizeEmail = (email: string): string => email.trim().toLowerCase()

/** The raw token only ever lives in the emailed link; the database keeps its hash. */
export const hashInviteToken = (token: string): string => createHash('sha256').update(token).digest('hex')

export function newInviteToken(): { token: string; tokenHash: string; expiresAt: string } {
  const token = randomBytes(32).toString('base64url')
  return {
    token,
    tokenHash: hashInviteToken(token),
    expiresAt: new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000).toISOString(),
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function siteUrl(payload: Payload): string {
  return (payload.config.serverURL || process.env.PAYLOAD_PUBLIC_SERVER_URL || 'https://ueforged.com').replace(/\/$/, '')
}

/** Emails a dealer their invite link. */
export async function sendDealerInviteEmail(payload: Payload, email: string, token: string): Promise<void> {
  const link = `${siteUrl(payload)}/dealer/welcome?token=${encodeURIComponent(token)}`
  const safeLink = escapeHtml(link)

  const html =
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#0b0b0b;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0b;padding:40px 16px;">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#141414;border:1px solid #2a2a2a;">' +
    '<tr><td style="padding:40px 40px 8px;font-family:Georgia,serif;font-size:22px;letter-spacing:6px;color:#c9a227;text-transform:uppercase;">UEForged</td></tr>' +
    '<tr><td style="padding:0 40px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:11px;letter-spacing:4px;color:#8a8a8a;text-transform:uppercase;">Authorized dealer program</td></tr>' +
    '<tr><td style="padding:32px 40px 0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#e8e8e8;font-size:16px;line-height:1.6;">' +
    '<p style="margin:0 0 16px;font-size:24px;color:#ffffff;">You’re invited to become a UEForged dealer.</p>' +
    '<p style="margin:0 0 16px;">Upper Echelon Forged is a custom forged-wheel brand based in Delta, BC. As a dealer you get dealer pricing, ' +
    'a private portal to place and track orders, and discounts that grow with your volume.</p>' +
    '<p style="margin:0 0 28px;">Set up your account in about two minutes: add your business details and choose your own password.</p>' +
    '</td></tr>' +
    '<tr><td style="padding:0 40px;">' +
    '<a href="' + safeLink + '" style="display:inline-block;background:#c9a227;color:#0b0b0b;font-family:system-ui,-apple-system,Segoe UI,sans-serif;' +
    'font-size:14px;font-weight:700;letter-spacing:2px;text-transform:uppercase;text-decoration:none;padding:16px 32px;">Set up my dealer account</a>' +
    '</td></tr>' +
    '<tr><td style="padding:28px 40px 40px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#8a8a8a;font-size:13px;line-height:1.6;">' +
    '<p style="margin:0 0 12px;">This link works for ' + INVITE_DAYS + ' days and only for ' + escapeHtml(email) + '.</p>' +
    '<p style="margin:0 0 12px;">If the button doesn’t work, paste this into your browser:<br><a href="' + safeLink + '" style="color:#c9a227;word-break:break-all;">' + safeLink + '</a></p>' +
    '<p style="margin:0;">Questions? Just reply to this email.</p>' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>'

  const settings = await payload.findGlobal({ slug: 'site-settings' }).catch(() => null)
  const replyTo = (settings?.contactEmail as string | undefined)?.trim() || undefined

  await payload.sendEmail({
    to: email,
    subject: 'Your invitation to the UEForged dealer program',
    html,
    ...(replyTo ? { replyTo } : {}),
  })
}

/** Tells staff that an invited dealer finished setting up their account. */
export async function sendDealerJoinedNotification(
  payload: Payload,
  dealer: { companyName: string; contactName: string; email: string; phone: string; region: string },
): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  const contactEmail = (settings?.contactEmail as string | undefined)?.trim()
  if (!contactEmail) return

  const rows = [
    ['Business', dealer.companyName],
    ['Contact', dealer.contactName],
    ['Email', dealer.email],
    ['Phone', dealer.phone],
    ['Region', dealer.region],
  ]
    .map(
      ([k, v]) =>
        '<tr><td style="padding:6px 12px 6px 0;font-weight:600;">' + escapeHtml(k) + '</td><td style="padding:6px 0;">' + escapeHtml(v || '—') + '</td></tr>',
    )
    .join('')

  await payload.sendEmail({
    to: contactEmail,
    subject: `New dealer signed up: ${dealer.companyName}`,
    html:
      '<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#333;">' +
      '<p>An invited dealer finished setting up their account. They can now log in and order.</p>' +
      '<table style="border-collapse:collapse;">' + rows + '</table>' +
      '<p style="margin-top:16px;font-size:14px;color:#666;">Manage them in Admin → Dealers.</p></body></html>',
  })
}
