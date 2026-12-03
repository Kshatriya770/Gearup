/** Shared, dependency-free transactional templates used by the app and preview sender. */
export type EmailBrand = {
  siteUrl: string;
  email: string;
  phone: string;
  whatsapp: string;
  address?: string;
  legalLine?: string;
};

export const defaultEmailBrand: EmailBrand = {
  siteUrl: 'https://gearup-umber.vercel.app',
  email: 'sales@gearupmotorcycles.co.uk',
  phone: '0744 072 1478',
  whatsapp: '447440721478',
};

export type EmailContent = {
  heading: string;
  preheader?: string;
  category?: string;
  paragraphs: string[];
  rows?: [string, string][];
  summary?: { label: string; value: string; detail?: string };
  next?: { heading: string; text: string };
  cta?: { label: string; href: string };
  secondary?: { label: string; href: string };
  notice?: string;
  linkFallback?: boolean;
  audience?: 'customer' | 'staff';
  preview?: boolean;
};
export type EmailMessage = { subject: string; html: string; text: string };
export type EmailOptions = { brand?: EmailBrand; preview?: boolean };

export const escapeEmailHtml = (value: string) => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
const esc = escapeEmailHtml;
const multiline = (value: string) => esc(value).replace(/\r?\n/g, '<br>');
const gbp = (pence: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);

/** Never turn a value from a form into an executable URL in an email. */
export function emailWebUrl(value: string) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error('Email links must use HTTP or HTTPS without credentials.');
  return url.href;
}
function pageUrl(brand: EmailBrand, path: string) { return new URL(path, emailWebUrl(brand.siteUrl)).href; }

/** Table layout and inline styles retain the hierarchy when a mail client strips the style block. */
export function renderEmail(content: EmailContent, brand: EmailBrand = defaultEmailBrand) {
  const site = emailWebUrl(brand.siteUrl);
  const cta = content.cta ? { ...content.cta, href: emailWebUrl(content.cta.href) } : undefined;
  const secondary = content.secondary ? { ...content.secondary, href: emailWebUrl(content.secondary.href) } : undefined;
  const address = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(brand.email) ? brand.email : defaultEmailBrand.email;
  const phoneDigits = brand.phone.replace(/\D/g, '').replace(/^0/, '44');
  const whatsapp = brand.whatsapp.replace(/\D/g, '');
  const staff = content.audience === 'staff';
  const preheader = content.preheader || content.heading;
  const rowHtml = content.rows?.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;border-top:1px solid #e4e3df;margin:24px 0 0">${content.rows.map(([label, value]) => `<tr><td width="38%" valign="top" style="width:38%;padding:13px 12px 13px 0;border-bottom:1px solid #e4e3df;font-size:13px;line-height:20px;color:#63636b;word-wrap:break-word;overflow-wrap:anywhere">${esc(label)}</td><td valign="top" style="padding:13px 0;border-bottom:1px solid #e4e3df;font-size:14px;line-height:20px;font-weight:bold;color:#151517;word-wrap:break-word;overflow-wrap:anywhere">${multiline(value)}</td></tr>`).join('')}</table>` : '';
  const summaryHtml = content.summary ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:24px 0 0"><tr><td bgcolor="#f4f3ef" style="background-color:#f4f3ef;padding:22px 24px;border-left:4px solid #E1141B"><p style="margin:0 0 8px;font-size:11px;line-height:16px;letter-spacing:1.5px;font-weight:bold;text-transform:uppercase;color:#616169">${esc(content.summary.label)}</p><p style="margin:0;font-size:32px;line-height:38px;letter-spacing:-1px;font-weight:900;color:#151517;word-break:break-word">${esc(content.summary.value)}</p>${content.summary.detail ? `<p style="margin:8px 0 0;font-size:13px;line-height:20px;color:#63636b;overflow-wrap:anywhere">${esc(content.summary.detail)}</p>` : ''}</td></tr></table>` : '';
  const nextHtml = content.next ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:24px 0 0"><tr><td style="padding:18px 20px;border:1px solid #e4e3df;border-radius:8px"><p style="margin:0 0 6px;font-size:14px;line-height:20px;font-weight:bold;color:#151517">${esc(content.next.heading)}</p><p style="margin:0;font-size:14px;line-height:22px;color:#5a5a63">${multiline(content.next.text)}</p></td></tr></table>` : '';
  const buttonHtml = cta ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:26px 0 0"><tr><td align="center" bgcolor="#E1141B" style="background-color:#E1141B;border-radius:6px;mso-padding-alt:17px 24px"><a href="${esc(cta.href)}" target="_blank" style="display:block;padding:17px 24px;font-size:15px;line-height:20px;font-weight:bold;color:#ffffff;text-decoration:none;border:1px solid #E1141B;border-radius:6px;mso-padding-alt:0">${esc(cta.label)}&nbsp; &rarr;</a></td></tr></table>` : '';
  const previewHtml = content.preview ? '<tr><td align="center" bgcolor="#fff0f0" style="padding:12px 20px;color:#9d1520;background:#fff0f0;font-size:12px;line-height:18px;font-weight:bold">DESIGN PREVIEW · Sample data only. No booking, payment or account action has occurred.</td></tr>' : '';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(content.heading)} | GearUp Motorcycles</title>
<style>body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table,td{mso-table-lspace:0;mso-table-rspace:0}img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}@media only screen and (max-width:620px){.outer{padding:14px 8px!important}.body-cell{padding:28px 22px!important}.brand-cell{padding:24px 22px!important}.email-title{font-size:29px!important;line-height:33px!important}.email-logo{width:175px!important;height:auto!important}.header-note{font-size:10px!important;letter-spacing:.6px!important}.footer-cell{padding:24px 22px!important}}</style></head>
<body style="margin:0;padding:0;width:100%;background-color:#eeede9;font-family:Arial,Helvetica,sans-serif;color:#151517">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eeede9" style="width:100%;background-color:#eeede9"><tr><td class="outer" align="center" style="padding:36px 16px">
<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="email-shell" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:separate;background-color:#ffffff;border:1px solid #deddd8;border-radius:12px;overflow:hidden">
<tr><td height="5" bgcolor="#E1141B" style="height:5px;line-height:5px;font-size:0;background-color:#E1141B">&nbsp;</td></tr>
<tr><td class="brand-cell" bgcolor="#09090b" style="padding:28px 32px;background-color:#09090b"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle"><a href="${esc(site)}" style="color:#ffffff;text-decoration:none"><img class="email-logo" src="cid:gearup-logo" width="208" height="72" alt="GearUp Motorcycles" style="display:block;width:208px;height:72px;max-width:100%;color:#ffffff;font-size:18px;font-weight:bold"></a></td><td class="header-note" align="right" valign="middle" style="padding-left:16px;color:#ccccd1;font-size:11px;line-height:17px;letter-spacing:1.2px;font-weight:bold">${staff ? 'STAFF<br>NOTIFICATION' : 'YOUR BIKE.<br>OUR PASSION.'}</td></tr></table></td></tr>
${previewHtml}
<tr><td class="body-cell" bgcolor="#ffffff" style="padding:34px 32px 36px;background-color:#ffffff">
<p style="margin:0 0 12px;font-size:11px;line-height:16px;font-weight:bold;letter-spacing:1.7px;text-transform:uppercase;color:#c2131a">${esc(content.category || (staff ? 'GearUp team' : 'GearUp Motorcycles'))}</p>
<h1 class="email-title" style="margin:0 0 22px;font-size:34px;line-height:38px;font-weight:900;letter-spacing:-1.1px;color:#151517">${multiline(content.heading)}</h1>
${content.paragraphs.map(p => `<p style="margin:0 0 14px;font-size:15px;line-height:24px;color:#53535c;overflow-wrap:anywhere">${multiline(p)}</p>`).join('')}
${summaryHtml}${rowHtml}${nextHtml}${buttonHtml}
${secondary ? `<p style="margin:18px 0 0;text-align:center;font-size:14px;line-height:22px"><a href="${esc(secondary.href)}" style="color:#b9161d;text-decoration:underline;font-weight:bold">${esc(secondary.label)}</a></p>` : ''}
${content.notice ? `<p style="margin:22px 0 0;font-size:12px;line-height:20px;color:#6b6b73">${multiline(content.notice)}</p>` : ''}
${content.linkFallback && cta ? `<p style="margin:18px 0 0;font-size:12px;line-height:19px;color:#6b6b73">Button not working? Copy this link into your browser:<br><a href="${esc(cta.href)}" style="color:#6b6b73;text-decoration:underline;word-break:break-all;overflow-wrap:anywhere">${esc(cta.href)}</a></p>` : ''}
</td></tr>
<tr><td class="footer-cell" bgcolor="#f8f7f4" style="background-color:#f8f7f4;border-top:1px solid #e4e3df;padding:24px 32px"><p style="margin:0 0 7px;font-size:15px;line-height:22px;font-weight:bold;color:#151517">${staff ? 'GearUp team workspace' : 'A real team. Ready to help.'}</p><p style="margin:0;font-size:13px;line-height:24px;color:#5a5a63"><a href="tel:+${phoneDigits}" style="color:#151517;text-decoration:none;font-weight:bold">${esc(brand.phone)}</a>&nbsp; &middot; &nbsp;<a href="https://wa.me/${whatsapp}" style="color:#151517;text-decoration:underline">WhatsApp us</a><br><a href="mailto:${esc(address)}" style="color:#5a5a63;text-decoration:underline;word-break:break-word">${esc(address)}</a></p></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px"><tr><td align="center" style="padding:20px 20px 0;font-size:11px;line-height:18px;color:#707078"><p style="margin:0 0 5px;font-weight:bold;letter-spacing:.7px">GEARUP MOTORCYCLES</p><p style="margin:0">${staff ? 'Internal notification. Customer information belongs in the secure DMS.' : 'This email relates to your GearUp account, enquiry or order.'}</p>${brand.address ? `<p style="margin:7px 0 0">${multiline(brand.address)}</p>` : ''}${brand.legalLine ? `<p style="margin:7px 0 0">${esc(brand.legalLine)}</p>` : ''}<p style="margin:8px 0 0"><a href="${esc(pageUrl(brand, '/contact'))}" style="color:#707078;text-decoration:underline">Contact GearUp</a>&nbsp; &middot; &nbsp;<a href="${esc(pageUrl(brand, '/legal'))}" style="color:#707078;text-decoration:underline">Legal &amp; policies</a></p></td></tr></table>
</td></tr></table></body></html>`;
  const text = [
    ...(content.preview ? ['DESIGN PREVIEW — Sample data only. No booking, payment or account action has occurred.', ''] : []),
    'GEARUP MOTORCYCLES', content.category || '', '', content.heading, '', ...content.paragraphs.flatMap(p => [p, '']),
    ...(content.summary ? [content.summary.label + ': ' + content.summary.value, content.summary.detail || '', ''] : []),
    ...(content.rows || []).map(([key, value]) => `${key}: ${value}`), '',
    ...(content.next ? [content.next.heading, content.next.text, ''] : []),
    ...(cta ? [`${cta.label}: ${cta.href}`, ''] : []), ...(secondary ? [`${secondary.label}: ${secondary.href}`, ''] : []), content.notice || '', '',
    'GearUp Motorcycles', brand.phone, address, `WhatsApp: https://wa.me/${whatsapp}`, site, brand.address || '', brand.legalLine || '',
  ].join('\n').trim();
  return { html, text };
}

function message(subject: string, content: EmailContent, options: EmailOptions = {}): EmailMessage {
  return { subject, ...renderEmail({ ...content, preview: options.preview }, options.brand) };
}

export function buildVerificationEmail(data: { name?: string; url: string }, options: EmailOptions = {}) {
  return message('Verify your GearUp email', {
    category: 'Your account', heading: 'One last step.\nMake it yours.', preheader: 'Confirm your email address to securely access your GearUp account.',
    paragraphs: [`Hi ${data.name?.trim().split(/\s+/)[0] || 'there'},`, 'Please confirm this email address to securely access your GearUp account and any customer records linked to it.'],
    cta: { label: 'Verify my email', href: data.url }, linkFallback: true,
    notice: 'If you did not request this email, you can safely ignore it. Do not forward this verification link.',
  }, options);
}

export function buildPasswordResetEmail(data: { name?: string; url: string }, options: EmailOptions = {}) {
  return message('Reset your GearUp password', {
    category: 'Account security', heading: 'Let’s get you\nback in.', preheader: 'Choose a new GearUp password. Your reset link expires in one hour.',
    paragraphs: [`Hi ${data.name?.trim().split(/\s+/)[0] || 'there'},`, 'We received a request to reset your GearUp password. Use the button below to choose a new one.'],
    next: { heading: 'Your link is valid for one hour', text: 'For your security, keep this link private. If it has expired, request a fresh reset link from the sign-in page.' },
    cta: { label: 'Choose a new password', href: data.url }, linkFallback: true,
    notice: 'Didn’t request a reset? Your password has not changed, and you can safely ignore this email.',
  }, options);
}

export const emailLeadTypes = ['enquiry', 'viewing', 'finance', 'part_exchange', 'sell_bike', 'insurance', 'stock_alert', 'newsletter', 'workshop'] as const;
export type EmailLeadType = typeof emailLeadTypes[number];
export const emailLeadLabels: Record<EmailLeadType, string> = {
  enquiry: 'General enquiry', viewing: 'Viewing request', finance: 'Finance application', part_exchange: 'Part-exchange valuation', sell_bike: 'Sell your bike', insurance: 'Insurance enquiry', stock_alert: 'Stock interest', newsletter: 'Newsletter', workshop: 'Workshop booking request',
};
const leadCopy: Record<EmailLeadType, { heading: string; intro: string; next: string; route: string; button: string }> = {
  enquiry: { heading: 'You’re on our radar.', intro: 'Thanks for getting in touch. Your message is with the GearUp team.', next: 'We’ll review your enquiry and get back to you using the contact details you supplied.', route: '/used-bikes', button: 'Explore our bikes' },
  viewing: { heading: 'Let’s get you\ncloser to your next bike.', intro: 'We’ve received your viewing request.', next: 'The team will contact you to confirm a suitable date and time. Your appointment is not booked until we confirm it.', route: '/contact', button: 'Contact the showroom' },
  finance: { heading: 'Your finance details\nare with us.', intro: 'Thanks for submitting your finance application. The GearUp team will review your details and contact you about the next steps.', next: 'This confirms receipt of your application, not finance approval or an offer. Finance is subject to status and the provider’s assessment.', route: '/finance', button: 'View finance information' },
  part_exchange: { heading: 'Your next ride\nstarts here.', intro: 'We’ve received your part-exchange details and will review your bike for a valuation.', next: 'The team will contact you with the next steps. Any valuation will be subject to the bike’s condition and our checks.', route: '/used-bikes', button: 'Find your next bike' },
  sell_bike: { heading: 'Your bike details\nare with our team.', intro: 'Thanks for telling us about your bike. We’ve received your request to sell it to GearUp.', next: 'We’ll review the information and contact you to discuss a possible offer. An offer is not confirmed until we’ve completed our checks.', route: '/sell-your-bike', button: 'View the selling process' },
  insurance: { heading: 'Your insurance enquiry\nis with us.', intro: 'Thanks for contacting GearUp. We’ve recorded your insurance enquiry for the team to review.', next: 'We can help with the bike’s details. Quotes and insurance cover must be arranged directly with your insurer; this email does not confirm cover.', route: '/insurance', button: 'View insurance information' },
  stock_alert: { heading: 'We know what\nyou’re looking for.', intro: 'Thanks for telling us about your next bike. Your stock-interest request has been recorded.', next: 'Our team can review your preferences and contact you about suitable stock. You can also browse the latest bikes at any time.', route: '/used-bikes', button: 'See current stock' },
  newsletter: { heading: 'Thanks for\nstaying in the loop.', intro: 'We’ve received your request for GearUp news and updates.', next: 'Changed your mind? Reply to this email and ask us to stop sending marketing updates. You can ask us to update your preferences at any time.', route: '/used-bikes', button: 'Browse new arrivals' },
  workshop: { heading: 'Your workshop request\nis with us.', intro: 'Thanks for choosing GearUp for your bike. We’ve received your workshop booking request.', next: 'We’ll check availability and contact you to confirm the work, price and appointment. Your preferred slot is not confirmed yet.', route: '/workshop', button: 'View workshop services' },
};
export type LeadEmailData = { type: EmailLeadType; id: string; name: string; email?: string | null; phone?: string | null; bike?: string | null; fields: Record<string, string>; message?: string | null; sourcePage?: string; photoCount?: number };

function leadRows(data: LeadEmailData): [string, string][] {
  // Financial and insurance forms can contain DOB, income and address history; keep these in the CRM.
  const fields = ['finance', 'insurance'].includes(data.type) ? [] : Object.entries(data.fields).filter(([key, value]) => value && !/consent|privacy|eligibility|search|^name$|first name|last name|e.?mail|phone|mobile|birth|income|address|employ|mortgage|bank|password|token/i.test(key)).slice(0, 10);
  return [...(data.bike ? [['Bike', data.bike] as [string, string]] : []), ...fields, ...(data.photoCount ? [['Photos received', `${data.photoCount} photo${data.photoCount === 1 ? '' : 's'}`] as [string, string]] : [])];
}

export function buildLeadEmail(data: LeadEmailData, audience: 'customer' | 'staff', options: EmailOptions = {}) {
  const brand = options.brand || defaultEmailBrand;
  const label = emailLeadLabels[data.type];
  const copy = leadCopy[data.type];
  const reference = `ENQ-${data.id.slice(-8).toUpperCase()}`;
  if (audience === 'staff') return message(`New ${label.toLowerCase()}: ${data.name}`, {
    audience, category: 'Action for the GearUp team', heading: `New ${label.toLowerCase()}`, preheader: `${data.name} sent a ${label.toLowerCase()}. Open the CRM to respond.`,
    paragraphs: [`${data.name} sent a ${label.toLowerCase()} through the website.`],
    summary: { label: 'Enquiry reference', value: reference, detail: label },
    rows: [['Customer', data.name], ...(data.email ? [['Email', data.email] as [string, string]] : []), ...(data.phone ? [['Phone', data.phone] as [string, string]] : []), ...leadRows(data)],
    next: { heading: 'Review and follow up', text: 'Open the CRM to review the complete submission, any message and uploaded photos, assign the enquiry and record your response.' },
    cta: { label: 'Open enquiry in the CRM', href: pageUrl(brand, `/admin/leads/${encodeURIComponent(data.id)}`) },
    notice: 'Staff notification. Financial information and other sensitive application details remain in the secure CRM.',
  }, options);
  return message(`GearUp Motorcycles: ${label} received`, {
    category: label, heading: copy.heading, preheader: copy.intro,
    paragraphs: [`Hi ${data.name.trim().split(/\s+/)[0] || 'there'},`, copy.intro],
    rows: [['Reference', reference], ...leadRows(data)], next: { heading: 'What happens next', text: copy.next },
    cta: { label: copy.button, href: pageUrl(brand, copy.route) },
    notice: 'Need to add something? Reply to this email or contact the showroom below.',
  }, options);
}

export type OrderEmailData = {
  id: string; reference: string; firstName: string; lastName?: string | null; email?: string | null; phone?: string | null;
  bikeName?: string | null; depositAmount: number; balanceDue: number; amountPaid: number;
  items: { name: string; quantity: number; unitPrice: number }[];
  discountTotal: number; discountCode?: string | null; deliveryFee: number;
  fulfilment: 'collection' | 'delivery'; deliveryPostcode?: string | null; review: boolean; receiptUrl?: string | null;
};

export function buildOrderEmail(data: OrderEmailData, audience: 'customer' | 'staff', options: EmailOptions = {}) {
  const brand = options.brand || defaultEmailBrand;
  const staff = audience === 'staff';
  const bike = Boolean(data.bikeName);
  const heading = data.review ? (staff ? 'Payment review\nrequired.' : 'Payment received.\nWe need to check a detail.') : bike ? (staff ? 'Another bike\nreserved.' : 'Your bike.\nReserved for you.') : (staff ? 'New accessories\norder.' : 'Good choice.\nYour order is in.');
  const rows: [string, string][] = [
    ['Order reference', data.reference],
    ...(data.bikeName ? [['Bike', data.bikeName], [data.review ? 'Requested reservation deposit' : 'Reservation deposit paid', gbp(data.depositAmount)]] as [string, string][] : []),
    ...data.items.map(item => [`${item.quantity} × ${item.name}`, gbp(item.quantity * item.unitPrice)] as [string, string]),
    ...(data.discountTotal ? [[`Discount${data.discountCode ? ` (${data.discountCode})` : ''}`, `−${gbp(data.discountTotal)}`] as [string, string]] : []),
    ...(data.deliveryFee ? [['Postage / delivery charge', gbp(data.deliveryFee)] as [string, string]] : []),
    ...(!data.review && bike ? [['Bike balance remaining', gbp(data.balanceDue)] as [string, string]] : []),
    ['Fulfilment requested', data.fulfilment === 'delivery' ? `Delivery${data.deliveryPostcode ? ` to ${data.deliveryPostcode}` : ''}` : 'Showroom collection'],
    ...(staff ? [['Customer', [data.firstName, data.lastName].filter(Boolean).join(' ')], ...(data.email ? [['Email', data.email]] : []), ...(data.phone ? [['Phone', data.phone]] : [])] as [string, string][] : []),
  ];
  const intro = data.review ? 'We received the payment, but the amount or stock availability needs checking. This order is not confirmed yet.' : bike ? `The ${data.bikeName} is now reserved${staff ? ' for the customer' : ' for you'} and has been taken off sale.` : `We’ve received ${staff ? 'the customer’s' : 'your'} accessories order and payment.`;
  const next = data.review ? (staff ? 'Do not fulfil this order. Check the payment and stock in the DMS, contact the customer and resolve the issue or arrange a refund through Stripe.' : 'Our team will check the details and contact you to resolve the issue or arrange a refund. You do not need to pay again.') : bike ? 'The GearUp team will contact you to agree the remaining payment and collection or delivery arrangements.' : data.fulfilment === 'delivery' ? 'We’ll prepare the accessories and contact you with the delivery arrangements. This email is not a dispatch notification.' : 'We’ll prepare the accessories and contact you when they are ready. Please wait for confirmation before collecting.';
  return message(staff ? `${data.review ? 'Payment review required' : bike ? 'Bike reserved' : 'Accessories order'}: ${data.reference}` : `GearUp order ${data.reference}`, {
    audience, category: data.review ? 'Payment update · action required' : bike ? 'Reservation confirmed' : 'Order confirmed', heading,
    preheader: `${data.review ? 'Payment received; order awaiting review' : bike ? 'Your bike is reserved' : 'Your accessories order is confirmed'} · ${data.reference}`,
    paragraphs: [staff ? `${data.firstName} ${data.lastName || ''}`.trim() + ` paid ${gbp(data.amountPaid)}.` : `Hi ${data.firstName},`, intro],
    summary: { label: 'Payment received', value: gbp(data.amountPaid), detail: data.review ? 'Order awaiting review — not confirmed' : bike ? 'Reservation deposit and any accessories paid today' : 'Paid today' },
    rows, next: { heading: data.review ? (staff ? 'Action required before fulfilment' : 'What happens next') : 'What happens next', text: next },
    cta: { label: staff ? 'Open order in the DMS' : data.review ? 'View payment status' : bike ? 'View my reservation' : 'View my order', href: pageUrl(brand, staff ? `/admin/sales/${encodeURIComponent(data.id)}` : bike && !data.review ? '/account' : '/account/orders') },
    secondary: !staff && data.receiptUrl ? { label: 'View payment receipt', href: data.receiptUrl } : undefined,
    notice: staff ? 'Internal notification. Record progress and customer communications in the DMS.' : 'Keep this email for your records. Reply with your order reference if you need a hand.',
  }, options);
}
