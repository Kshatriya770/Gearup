import { getPageContent } from '@/server/services/page-content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/Icon';
import { legalPages, type LegalSlug } from '@/lib/cms';
import { getLegalPage, pageMetadata } from '@/server/services/cms';
import { CookieSettingsLink } from '@/components/layout/CookieConsent';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/legal', {
    title: 'Legal & policies',
    description: 'GearUp Motorcycles terms of sale, privacy, cookies, returns, warranty, delivery, insurance and complaints policies.',
  });
}

const icons: Record<LegalSlug, IconName> = {
  terms: 'doc',
  privacy: 'lock',
  cookies: 'info',
  returns: 'undo',
  'vehicle-condition': 'shieldcheck',
  delivery: 'truck',
  insurance: 'umbrella',
  complaints: 'chat',
};

/** One page that links to every policy, so the footer only needs a single link. */
export default async function LegalHubPage() {
  const copy = await getPageContent('legal');
  const slugs = Object.keys(legalPages) as LegalSlug[];
  const pages = await Promise.all(slugs.map((s) => getLegalPage(s)));
  return (
    <>
      <section className="phero">
        <div className="slab" aria-hidden="true"></div>
        <div className="wrap">
          <div>
            <div className="crumbs">
              <Link href="/">{copy.LinkHome}</Link>
              <span className="s">/</span>
              <span>{copy.spanLegalPolicies}</span>
            </div>
            <h1 className="disp">{copy.h1Legal}{" "}<em>{copy.emPolicies}</em>
            </h1>
            <p className="lede">{copy.pEverythingYouNeedToKnowAboutBuyingFromGearUp}</p>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="legal-hub">
            {slugs.map((s, i) => (
              <Link key={s} href={legalPages[s].path} className="legal-card">
                <span className="lc-ic">
                  <Icon name={icons[s]} />
                </span>
                <span>
                  <b>{pages[i].title || legalPages[s].title}</b>
                  <small>{copy['policy' + s.replaceAll('-', '')]}</small>
                </span>
                <Icon name="right" className="i lc-go" />
              </Link>
            ))}
          </div>
          <p className="muted mt2" style={{ fontSize: 14 }}>{copy.pWantToChangeYourCookieChoice}{" "}<CookieSettingsLink />
          </p>
        </div>
      </section>
    </>
  );
}
