import Link from 'next/link';
import '@/styles/insurance-advertisement.css';

/** Seopa permits a header link; no quote data or tracking scripts are collected here. */
export function InsuranceAdvertisement() {
  return <aside className="insurance-ad" aria-label="Advertisement">
    <div className="wrap insurance-ad-inner">
      <span className="insurance-ad-label">Ad</span>
      <a className="insurance-ad-link" href="https://www.quotezone.co.uk/SetAffiliate.php?aid=P5X3Z4-005&type=bike"
        target="_blank" rel="sponsored noopener" aria-label="Quotezone.co.uk (opens an external website in a new tab)">
        Quotezone.co.uk <span aria-hidden="true">↗</span>
      </a>
      <p>We receive a commission if you purchase a policy via this link. GearUp does not provide insurance advice. <Link href="/legal/insurance">Insurance information (IDD)</Link>.</p>
    </div>
  </aside>;
}
