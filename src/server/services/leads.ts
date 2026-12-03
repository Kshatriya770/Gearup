import 'server-only';
import type { LeadType } from '@/generated/prisma/client';
import { db } from '../db';
import { buildLeadEmail, emailLeadLabels } from '@/lib/email-templates';
import { getEmailBrand, sendEmail } from './email';
import type { StoredLeadPhoto } from './lead-photos';

export const leadTypeLabels: Record<LeadType, string> = emailLeadLabels;

export type LeadInput = {
  type: LeadType;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  fields: Record<string, string>;
  sourcePage?: string;
  bikeSlug?: string;
  marketingConsent?: boolean;
  photos?: StoredLeadPhoto[];
  submissionIpHash?: string;
};

function splitName(name?: string) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] ?? 'Website visitor', lastName: parts.slice(1).join(' ') || null };
}

/** Find the customer by email (then phone), or create them. Fills in blanks on an existing record. */
async function upsertCustomer(input: LeadInput) {
  const email = input.email?.trim().toLowerCase() || null;
  const phone = input.phone?.replace(/[^\d+]/g, '') || null;
  const { firstName, lastName } = splitName(input.name);
  const postcode = Object.entries(input.fields).find(([k]) => /postcode/i.test(k))?.[1]?.toUpperCase() ?? null;

  const existing =
    (email ? await db.customer.findUnique({ where: { email } }) : null) ?? (phone ? await db.customer.findFirst({ where: { phone } }) : null);

  if (existing) {
    return db.customer.update({
      where: { id: existing.id },
      data: {
        phone: existing.phone ?? phone,
        email: existing.email ?? email,
        lastName: existing.lastName ?? lastName,
        firstName: existing.firstName === 'Website visitor' && input.name ? firstName : existing.firstName,
        postcode: existing.postcode ?? postcode,
        marketingConsent: existing.marketingConsent || Boolean(input.marketingConsent),
      },
    });
  }
  return db.customer.create({
    data: { firstName, lastName, email, phone, postcode, source: input.sourcePage ?? 'website', marketingConsent: Boolean(input.marketingConsent) },
  });
}

/** Website form → customer + lead + emails. */
export async function createLead(input: LeadInput) {
  const customer = await upsertCustomer(input);
  const bike = input.bikeSlug ? await db.bike.findUnique({ where: { slug: input.bikeSlug }, select: { id: true, year: true, make: true, model: true } }) : null;

  const lead = await db.lead.create({
    data: {
      type: input.type,
      customerId: customer.id,
      bikeId: bike?.id ?? null,
      message: input.message?.slice(0, 5000) || null,
      data: input.fields,
      sourcePage: input.sourcePage?.slice(0, 200) ?? null,
      submissionIpHash: input.submissionIpHash,
      photos: input.photos?.length ? { create: input.photos } : undefined,
    },
  });

  const brand = await getEmailBrand();
  const data = {
    type: input.type,
    id: lead.id,
    name: [customer.firstName, customer.lastName].filter(Boolean).join(' '),
    email: customer.email,
    phone: customer.phone,
    bike: bike ? `${bike.year} ${bike.make} ${bike.model}` : null,
    fields: input.fields,
    photoCount: input.photos?.length,
  };
  const staffTo = process.env.STAFF_NOTIFY_EMAIL?.trim() || brand.email;
  const jobs: Promise<unknown>[] = [
    sendEmail({ to: staffTo, ...buildLeadEmail(data, 'staff', { brand }), replyTo: customer.email || brand.email }),
  ];
  if (customer.email) {
    jobs.push(sendEmail({ to: customer.email, ...buildLeadEmail(data, 'customer', { brand }), replyTo: brand.email }));
  }
  await Promise.allSettled(jobs);

  return lead;
}
