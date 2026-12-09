import Link from 'next/link';
import { Fragment } from 'react';
import { Icon } from '@/components/ui/Icon';
import { footerNav } from '@/lib/navigation';
import { getNavigation } from '@/server/services/navigation';
import { site } from '@/lib/site';
import { telHref, waHref, type Business } from '@/lib/cms';
import { getBusiness } from '@/server/services/cms';
import { CookieSettingsLink } from './CookieConsent';
import { SocialLinks } from './SocialLinks';

export async function Footer({ business }: { business?: Business } = {}) {
  const biz = business ?? await getBusiness();
  const navigation = await getNavigation();
  const wa = waHref(biz.whatsapp);
  return (
    <>
      <footer className="ftr">
        <div className="wrap">
          <div>
            <span className="ftr-logo" style={{ display: 'inline-flex', alignItems: 'flex-start' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/images/logo/gearup-logo.webp" alt={site.name} style={{ height: 56, width: 'auto' }} />
              <sup className="tm" aria-label="Registered trademark">
                ®
              </sup>
            </span>
            <p className="blurb">{site.description}</p>
            <div className="ftr-acts">
              <a href={telHref(biz.phone)} className="btn btn-red">
                <Icon name="phone" />
                {biz.phone}
              </a>
              <a href={wa} className="btn btn-wa" target="_blank" rel="noopener">
                <Icon name="wa" />
                WhatsApp us
              </a>
              <a href={`mailto:${biz.email}`} className="btn btn-email" title={biz.email}>
                <Icon name="mail" />
                Email us
              </a>
            </div>
            <p className="blurb">
              {biz.address &&
                biz.address.split(/\r?\n/).map((line) => (
                  <Fragment key={line}>
                    <br />
                    {line}
                  </Fragment>
                ))}
            </p>
          </div>
          {footerNav.map((col, index) => (
            <div key={col.title}>
              <h5>{col.title}</h5>
              <ul>
                {navigation[`footer${index}`].filter(item => item.visible).map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h5>Opening hours</h5>
            <div className="hours">
              {biz.hours.map(([day, time]) => (
                <Fragment key={day}>
                  <span>{day}</span>
                  <span>{time}</span>
                </Fragment>
              ))}
            </div>
            <p className="blurb">
              <Link href="/about">About GearUp</Link>
            </p>
            <SocialLinks socials={biz.socials} />
          </div>
        </div>
        <div className="legal">
          <div className="wrap">
            <span>
              © {new Date().getFullYear()} {site.name}.{biz.legalLine && <b className="legal-line"> {biz.legalLine}</b>}
            </span>
            <span>
              <Link href="/legal">Legal &amp; policies</Link> · <CookieSettingsLink />
            </span>
          </div>
        </div>
      </footer>
      <nav className="mbar" aria-label="Quick actions">
        <Link href="/contact">
          <Icon name="phone" />
          Call
        </Link>
        <a href={wa} className="mwa">
          <Icon name="wa" />
          WhatsApp
        </a>
        <Link href="/used-bikes" className="r">
          Find a bike <Icon name="right" />
        </Link>
      </nav>

    </>
  );
}
