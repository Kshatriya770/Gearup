import { buildLeadEmail, buildOrderEmail, buildPasswordResetEmail, buildVerificationEmail, defaultEmailBrand, emailLeadLabels, emailLeadTypes, type EmailMessage, type EmailLeadType, type LeadEmailData, type OrderEmailData } from './email-templates';

export type EmailPreview = EmailMessage & { key: string; title: string; audience: 'customer' | 'staff'; group: string };
const options = { brand: defaultEmailBrand, preview: true };

/** Fictional fixtures only. Rendering never touches accounts, payments, stock or the CRM. */
export function getEmailPreviews(): EmailPreview[] {
  const previews: EmailPreview[] = [
    { key: 'verify-email', title: 'Email verification', audience: 'customer', group: 'Account', ...buildVerificationEmail({ name: 'Alex Rider', url: `${defaultEmailBrand.siteUrl}/api/auth/verify-email?token=design-preview-not-a-valid-token&callbackURL=%2Faccount` }, options) },
    { key: 'password-reset', title: 'Password reset', audience: 'customer', group: 'Account', ...buildPasswordResetEmail({ name: 'Alex Rider', url: `${defaultEmailBrand.siteUrl}/reset-password?token=design-preview-not-a-valid-token` }, options) },
  ];
  const fields: Record<EmailLeadType, Record<string, string>> = {
    enquiry: { 'Topic': 'Help choosing my next bike' },
    viewing: { 'Preferred day': 'Saturday', 'Preferred time': 'Morning' },
    finance: { 'Date of birth': '01/01/1990', 'Annual income': '32000', 'Home address': 'Example address — private in CRM' },
    part_exchange: { 'Your bike': '2020 Yamaha MT-125', 'Mileage': '8,400 miles', 'Condition': 'Good', 'Postcode': 'LS1 1AA' },
    sell_bike: { 'Make and model': '2020 Yamaha MT-125', 'Mileage': '8,400 miles', 'Service history': 'Full', 'Postcode': 'LS1 1AA' },
    insurance: { 'Date of birth': '01/01/1990', 'Address': 'Example address — private in CRM' },
    stock_alert: { 'Preferred make': 'Honda', 'Engine size': '125cc', 'Budget': 'Up to £2,500' },
    newsletter: {},
    workshop: { 'Bike': '2020 Yamaha MT-125', 'Work required': 'Annual service and MOT', 'Preferred day': 'Monday' },
  };
  for (const [index, type] of emailLeadTypes.entries()) {
    const data: LeadEmailData = {
      type, id: `preview-lead-demo${String(index + 1).padStart(4, '0')}`, name: 'Alex Rider', email: 'alex@example.com', phone: '07700 900123',
      bike: ['viewing', 'finance', 'part_exchange'].includes(type) ? '2026 Keeway RKS 125' : undefined,
      fields: fields[type], photoCount: ['part_exchange', 'sell_bike'].includes(type) ? 4 : 0,
    };
    for (const audience of ['customer', 'staff'] as const) {
      previews.push({ key: `${type}-${audience}`, title: `${emailLeadLabels[type]} · ${audience}`, audience, group: 'Enquiries', ...buildLeadEmail(data, audience, options) });
    }
  }
  const base: OrderEmailData = {
    id: 'preview-order-1001', reference: 'DEMO-1001', firstName: 'Alex', lastName: 'Rider', email: 'alex@example.com', phone: '07700 900123',
    bikeName: '2026 Keeway RKS 125', depositAmount: 9900, balanceDue: 179600, amountPaid: 9900, items: [], discountTotal: 0,
    deliveryFee: 0, fulfilment: 'collection', review: false,
  };
  const orders: { key: string; title: string; data: OrderEmailData }[] = [
    { key: 'reservation', title: 'Bike reservation', data: base },
    { key: 'accessories-delivery', title: 'Accessories · delivery', data: { ...base, id: 'preview-order-1002', reference: 'DEMO-1002', bikeName: null, depositAmount: 0, balanceDue: 0, amountPaid: 8598, items: [{ name: 'Motorcycle gloves · Black / M', quantity: 1, unitPrice: 4999 }, { name: 'Disc lock · Red', quantity: 1, unitPrice: 3499 }], discountTotal: 500, discountCode: 'DEMO5', deliveryFee: 600, fulfilment: 'delivery', deliveryPostcode: 'LS1 1AA' } },
    { key: 'accessories-collection', title: 'Accessories · collection', data: { ...base, id: 'preview-order-1003', reference: 'DEMO-1003', bikeName: null, depositAmount: 0, balanceDue: 0, amountPaid: 4999, items: [{ name: 'Motorcycle gloves · Black / M', quantity: 1, unitPrice: 4999 }] } },
    { key: 'reservation-review', title: 'Bike payment review', data: { ...base, id: 'preview-order-1004', reference: 'DEMO-1004', amountPaid: 9500, review: true } },
    { key: 'accessories-review', title: 'Accessories payment review', data: { ...base, id: 'preview-order-1005', reference: 'DEMO-1005', bikeName: null, depositAmount: 0, balanceDue: 0, amountPaid: 4999, items: [{ name: 'Motorcycle gloves · Black / M', quantity: 1, unitPrice: 4999 }], review: true } },
  ];
  for (const order of orders) {
    for (const audience of ['customer', 'staff'] as const) {
      previews.push({ key: `${order.key}-${audience}`, title: `${order.title} · ${audience}`, audience, group: 'Orders', ...buildOrderEmail(order.data, audience, options) });
    }
  }
  return previews;
}
