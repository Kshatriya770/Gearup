import Link from 'next/link';
import { PHASE2 } from '@/lib/features';
import { Icon } from '@/components/ui/Icon';
import { getNavigation } from '@/server/services/navigation';
import { site } from '@/lib/site';
import { telHref, waHref, type Business } from '@/lib/cms';
import { getBusiness, getLegalPage } from '@/server/services/cms';
import { BasketCount } from './BasketCount';
import { MenuButton } from './MenuButton';
import { NavLink } from './NavLink';
import { InsuranceAdvertisement } from './InsuranceAdvertisement';

export async function Header({ business }: { business?: Business } = {}) {
  const biz = business ?? await getBusiness();
  const navigation = await getNavigation();
  const insuranceNotice = await getLegalPage('insurance');
  return (
    <>
      <div className="promo">
        <div className="wrap">
          <ul>
            {biz.promos.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <a href={waHref(biz.whatsapp)} className="wa-pill" target="_blank" rel="noopener">
            <Icon name="wa" />
            <span>
              WhatsApp<span className="wa-us"> us</span>
            </span>
          </a>
        </div>
      </div>
      <header className="hd">
        <div className="hd-top">
          <div className="wrap">
            <Link href="/" className="logo" aria-label="GearUp Motorcycles home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/images/logo/gearup-logo.webp" alt={site.name} />
              <sup className="tm" aria-label="Registered trademark">
                ®
              </sup>
            </Link>
            <div className="hd-act">
              <a href={telHref(biz.phone)} className="call">
                <Icon name="phone" />
                <span>
                  Call the showroom<b>{biz.phone}</b>
                </span>
              </a>
              {PHASE2 && (
                <Link href="/account">
                  <Icon name="pin" />
                  Track my bike
                </Link>
              )}
              <Link href="/account/saved">
                <Icon name="heart" />
                Saved
              </Link>
              <Link href="/account">
                <Icon name="user" />
                Account
              </Link>
              <Link href="/basket" className="bsk">
                <Icon name="bag" />
                Basket
                <BasketCount />
              </Link>
            </div>
            <MenuButton links={navigation.mobile.filter(item => item.visible)} />
          </div>
        </div>
        <nav className="nav2" aria-label="Main">
          <div className="wrap">
            {navigation.main.filter(item => item.visible).map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.icon && <Icon name={item.icon} />}
                <span className="nav-label">{item.label}</span>
              </NavLink>
            ))}
            <Link href="/used-bikes" className="cta">
              Reserve online
            </Link>
          </div>
        </nav>
      </header>
      {insuranceNotice.published && insuranceNotice.body && <InsuranceAdvertisement />}
    </>
  );
}
