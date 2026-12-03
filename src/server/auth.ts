import 'server-only';
import { cache } from 'react';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { nextCookies } from 'better-auth/next-js';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Role } from '@/generated/prisma/client';
import { db } from './db';
import { buildPasswordResetEmail, buildVerificationEmail } from '@/lib/email-templates';
import { getEmailBrand, sendEmail } from './services/email';

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: 'postgresql' }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    sendResetPassword: async ({ user, url }) => {
      const brand = await getEmailBrand();
      const mail = buildPasswordResetEmail({ name: user.name, url }, { brand });
      await sendEmail({ to: user.email, ...mail, replyTo: brand.email });
    },
  },
  emailVerification: {
    sendOnSignUp: false,
    sendVerificationEmail: async ({ user, url }) => {
      const brand = await getEmailBrand();
      const mail = buildVerificationEmail({ name: user.name, url }, { brand });
      const result = await sendEmail({ to: user.email, ...mail, replyTo: brand.email });
      if (!result.sent) throw new Error('Verification email could not be sent. Please try again later.');
    },
  },
  user: {
    additionalFields: {
      // Never settable from the sign-up form; staff roles are given in the admin.
      role: { type: 'string', defaultValue: 'customer', input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24,
    // Signed cookie copy of the session: most page loads skip the database lookup (re-checked every 5 min).
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  plugins: [nextCookies()],
});

export type SessionUser = { id: string; name: string; email: string; role: Role };

export const STAFF_ROLES: Role[] = ['sales', 'manager', 'admin'];

/** Current signed-in user, or null. Use in server components, actions and route handlers. Looked up once per request. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, role } = session.user as typeof session.user & { role: Role };
  return { id, name, email, role };
});

/** For /admin pages and actions: must be staff, optionally with one of the given roles. */
export async function requireStaff(roles: Role[] = STAFF_ROLES): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect('/admin/login');
  if (!roles.includes(user.role)) redirect('/admin/login?denied=1');
  return user;
}

/** For /account pages: any signed-in user. */
export async function requireUser(next = '/account'): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}
