import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: `${site.name} · Coming soon` },
  description: 'Our new website is on its way.',
  robots: { index: false, follow: false },
};

/** Shown for every public page while coming soon mode is on (see src/lib/coming-soon.ts). */
export default function ComingSoonPage() {
  return (
    <main className="cs">
      <style>{`
        .cs{min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:48px 24px;background:var(--ink);color:#fff;text-align:center}
        .cs-logo{height:72px;width:auto}
        .cs-tag{color:var(--red);font-size:13px}
        .cs h1{font-size:clamp(56px,12vw,128px)}
        .cs p{max-width:460px;color:#b9b9c0;font-size:17px}
        .cs-contact{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:8px}
        .cs-contact a{padding:12px 20px;border:1px solid var(--char3);font-size:14px}
        .cs-contact a:hover{border-color:var(--red)}
      `}</style>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cs-logo" src="/assets/images/logo/gearup-logo.webp" alt={site.name} />
      <span className="cs-tag lab">New website</span>
      <h1 className="disp">Coming soon</h1>
      <p>We&rsquo;re putting the finishing touches to our new website. In the meantime, give us a call or send us a message.</p>
      <div className="cs-contact lab">
        <a href={site.phone.href}>Call {site.phone.display}</a>
        <a href={site.whatsapp}>WhatsApp</a>
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </div>
    </main>
  );
}
