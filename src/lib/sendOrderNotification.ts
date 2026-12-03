import type { Payload } from 'payload'

export type OrderNotificationRow = [label: string, value: string]

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function sendOrderNotification(
  payload: Payload,
  order: { orderNumber: string; name: string; email: string; rows: OrderNotificationRow[] },
): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  const contactEmail = settings?.contactEmail as string | undefined
  if (!contactEmail?.trim()) {
    console.warn(
      '[sendOrderNotification] No contact email configured in Site Settings. No notification email sent.',
    )
    return
  }

  const tableRows = order.rows
    .filter(([, value]) => value && value.trim())
    .map(
      ([label, value]) =>
        '<tr><td style="padding:6px 12px 6px 0;vertical-align:top;font-weight:600;white-space:nowrap;">' +
        escapeHtml(label) +
        '</td><td style="padding:6px 0;white-space:pre-wrap;">' +
        escapeHtml(value) +
        '</td></tr>',
    )
    .join('')

  const html =
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#333;">' +
    '<p>New order <strong>' +
    escapeHtml(order.orderNumber) +
    '</strong> was placed on the website.</p>' +
    '<table style="border-collapse:collapse;">' +
    tableRows +
    '</table>' +
    '<p style="margin-top:16px;font-size:14px;color:#666;">Reply to: <a href="mailto:' +
    escapeHtml(order.email) +
    '">' +
    escapeHtml(order.email) +
    '</a> · Manage it in Admin → Orders.</p></body></html>'

  await payload.sendEmail({
    to: contactEmail,
    subject: `New order ${order.orderNumber} from ${order.name}`,
    html,
  })
}

/** Emails the site contact address when a dealer comments on an order. */
export async function sendOrderCommentNotification(
  payload: Payload,
  comment: { orderNumber: string; dealerName: string; message: string },
): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  const contactEmail = settings?.contactEmail as string | undefined
  if (!contactEmail?.trim()) return

  const html =
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#333;">' +
    '<p><strong>' +
    escapeHtml(comment.dealerName) +
    '</strong> commented on order <strong>' +
    escapeHtml(comment.orderNumber) +
    '</strong>:</p>' +
    '<blockquote style="margin:0;padding:8px 12px;border-left:3px solid #c9a84c;white-space:pre-wrap;">' +
    escapeHtml(comment.message) +
    '</blockquote>' +
    '<p style="margin-top:16px;font-size:14px;color:#666;">Reply by adding a comment to the order in Admin → Orders.</p></body></html>'

  await payload.sendEmail({
    to: contactEmail,
    subject: `Dealer comment on ${comment.orderNumber} from ${comment.dealerName}`,
    html,
  })
}

/**
 * Emails the customer (or dealer) a confirmation of the order they just placed, with their
 * order details and what happens next. Replies go to the site contact address.
 */
export async function sendOrderConfirmation(
  payload: Payload,
  order: { orderNumber: string; name: string; email: string; rows: OrderNotificationRow[]; isDealer: boolean },
): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  const contactEmail = (settings?.contactEmail as string | undefined)?.trim() || undefined
  const firstName = order.name.trim().split(/\s+/)[0] || order.name

  const tableRows = order.rows
    .filter(([, value]) => value && value.trim())
    .map(
      ([label, value]) =>
        '<tr><td style="padding:6px 16px 6px 0;vertical-align:top;color:#8a8a8a;white-space:nowrap;">' +
        escapeHtml(label) +
        '</td><td style="padding:6px 0;color:#1a1a1a;white-space:pre-wrap;">' +
        escapeHtml(value) +
        '</td></tr>',
    )
    .join('')

  const steps = [
    'We review your vehicle and specs, and confirm fitment.',
    'We send your quote and how to pay the $300 CAD rendering deposit. The rendering deposit is non-refundable.',
    'You approve the full 3D rendering of your wheels, then pay the order balance before any metal is cut.',
    'Your set is forged, finished, inspected and shipped.',
  ]

  const html =
    '<!DOCTYPE html><html><head><meta charset="utf-8"></head>' +
    '<body style="margin:0;background:#f4f2ee;font-family:Georgia,\'Times New Roman\',serif;color:#1a1a1a;">' +
    '<table role="presentation" width="100%" style="background:#f4f2ee;padding:32px 16px;"><tr><td align="center">' +
    '<table role="presentation" width="600" style="max-width:600px;width:100%;background:#ffffff;border-top:3px solid #c9a84c;">' +
    '<tr><td style="padding:32px 32px 8px;">' +
    '<p style="margin:0;font-family:system-ui,sans-serif;font-size:12px;letter-spacing:4px;color:#c9a84c;">UE FORGED</p>' +
    '<h1 style="margin:16px 0 0;font-size:26px;font-weight:normal;">Thank you, ' +
    escapeHtml(firstName) +
    '.</h1>' +
    '<p style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#444;">' +
    (order.isDealer
      ? 'Your dealer order has been received. You can follow its progress in the dealer portal.'
      : 'Your order has been received. A member of our team will be in touch within two business days.') +
    '</p>' +
    '<p style="font-family:system-ui,sans-serif;font-size:15px;color:#444;">Order number: <strong style="color:#1a1a1a;">' +
    escapeHtml(order.orderNumber) +
    '</strong></p></td></tr>' +
    '<tr><td style="padding:8px 32px;">' +
    '<p style="margin:16px 0 8px;font-family:system-ui,sans-serif;font-size:12px;letter-spacing:3px;color:#c9a84c;">WHAT HAPPENS NEXT</p>' +
    '<ol style="margin:0;padding-left:20px;font-family:system-ui,sans-serif;font-size:14px;line-height:1.7;color:#444;">' +
    steps.map((s) => '<li>' + escapeHtml(s) + '</li>').join('') +
    '</ol></td></tr>' +
    '<tr><td style="padding:8px 32px 24px;">' +
    '<p style="margin:16px 0 8px;font-family:system-ui,sans-serif;font-size:12px;letter-spacing:3px;color:#c9a84c;">YOUR ORDER</p>' +
    '<table style="border-collapse:collapse;font-family:system-ui,sans-serif;font-size:14px;">' +
    tableRows +
    '</table></td></tr>' +
    '<tr><td style="padding:16px 32px 32px;border-top:1px solid #eee;font-family:system-ui,sans-serif;font-size:13px;line-height:1.6;color:#777;">' +
    'Something to change or add? Just reply to this email and quote ' +
    escapeHtml(order.orderNumber) +
    '.<br>UEForged · <a href="https://ueforged.com" style="color:#c9a84c;">ueforged.com</a> · ' +
    '<a href="https://ueforged.com/terms" style="color:#c9a84c;">Terms of Sale</a></td></tr>' +
    '</table></td></tr></table></body></html>'

  await payload.sendEmail({
    to: order.email,
    replyTo: contactEmail,
    subject: `Your UEForged order ${order.orderNumber}`,
    html,
  })
}
