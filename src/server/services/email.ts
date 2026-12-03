import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultEmailBrand, type EmailBrand } from '@/lib/email-templates';
import { getBusiness } from './cms';

type Mail = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string };

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.MAIL_FROM?.trim());
}

/** Keep contact details consistent with the DMS, even on auth emails. */
export async function getEmailBrand(): Promise<EmailBrand> {
  const business = await getBusiness().catch(() => undefined);
  return {
    ...defaultEmailBrand,
    ...(business ? { email: business.email, phone: business.phone, whatsapp: business.whatsapp, address: business.address, legalLine: business.legalLine } : {}),
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || defaultEmailBrand.siteUrl,
  };
}

let logoContent: string | undefined;
async function logoAttachment() {
  // PNG + CID preserves the real GearUp logo without remote-image loading.
  // A missing logo file must never stop the email itself from sending.
  try {
    logoContent ??= (await readFile(join(process.cwd(), 'public/assets/images/logo/gearup-logo-email.png'))).toString('base64');
  } catch {
    console.error('[email] logo file unavailable; sending without it');
    return undefined;
  }
  return { filename: 'gearup-logo.png', content: logoContent, content_id: 'gearup-logo', content_type: 'image/png' };
}

/** Server-only Resend transport. Missing configuration never silently enables outbound mail. */
export async function sendEmail(mail: Mail): Promise<{ sent: boolean; id?: string; error?: string }> {
  if (!emailConfigured()) {
    console.info('[email skipped: configure RESEND_API_KEY and MAIL_FROM]');
    return { sent: false, error: 'not configured' };
  }
  try {
    const logo = mail.html.includes('cid:gearup-logo') ? await logoAttachment() : undefined;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        from: process.env.MAIL_FROM!.trim(),
        to: [mail.to].flat(),
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        reply_to: mail.replyTo || defaultEmailBrand.email,
        attachments: logo ? [logo] : undefined,
      }),
    });
    if (!res.ok) {
      const error = `Resend returned HTTP ${res.status}`;
      console.error('[email failed]', error);
      return { sent: false, error };
    }
    const result = await res.json() as { id: string };
    return { sent: true, id: result.id };
  } catch {
    console.error('[email failed] Unable to send email');
    return { sent: false, error: 'Unable to send email' };
  }
}
