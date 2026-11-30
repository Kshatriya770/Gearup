import { getServiceContent } from '@/server/services/cms';
import type { Metadata } from 'next';
import { pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { getPublicBikes } from '@/server/services/bikes';
import { StockBikeField } from '@/components/forms/StockBikeField';
import { LeadForm } from '@/components/forms/LeadForm';
import { Icon } from '@/components/ui/Icon';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/insurance', {
  title: 'Motorbike Insurance Enquiries',
  description: "Contact GearUp for bike information to help with your insurance arrangements. Arrange cover directly with your insurer.",
});
}

export default async function InsurancePage({ searchParams }: { searchParams: Promise<{ bike?: string | string[] }> }) {
  const content = await getServiceContent("insurance");
  const [bikes, query] = await Promise.all([getPublicBikes(), searchParams]);
  return (
    <div className="pg-insurance" style={{ display: 'contents' }}>

<section className="phero">
<div className="slab" aria-hidden="true"></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Insurance</span></div>
<h1 className="disp">Bike insurance <em>enquiries</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ctas"><a href="#quote" className="btn btn-red">Make an enquiry <Icon name="right" /></a><Link href="/contact" className="btn btn-ghost">Ask our team</Link></div>
</div>
<div className="pbox"><b>2 min</b><small>to send an enquiry. We will follow up during opening hours.</small></div>
</div>
</section>
<section className="sec" id="quote">
<div className="wrap">
<div className="split">
<div>
<div className="sh"><div><span className="tag">Make an enquiry</span><h2 className="disp">Tell us about <em>you &amp; the bike</em></h2><p>Our team can help with the details of your GearUp bike. This form sends an enquiry to GearUp; it does not compare quotes, arrange cover or send your information to an insurer.</p></div></div>
<LeadForm
  type="insurance"
  className="formcard"
  success={
    <div className="success">
      <Icon name="check" />
      Thanks. Your insurance enquiry has been saved. Our team will follow up with you. Arrange any cover directly with your insurer.
    </div>
  }
>
<div className="form">
<div className="fl"><label htmlFor="ireg">Bike registration</label><div className="plate" style={{ height: '56px', border: '2px solid #d8b200' }}><span><i></i>UK</span><input id="ireg" placeholder="AB12 CDE" maxLength={8} /></div><small>Buying from GearUp? Leave it blank and pick the bike below.</small></div>
<StockBikeField bikes={bikes} requestedSlug={query.bike} id="ibike" label="Or the GearUp bike you are buying (optional)" />
<div className="frow"><div className="fl"><label htmlFor="idob">Date of birth</label><input id="idob" required placeholder="DD / MM / YYYY" /></div><div className="fl sel"><label htmlFor="ilic">Licence</label><select id="ilic"><option>CBT</option><option>A1</option><option>A2</option><option>Full A</option></select><Icon name="down" /></div></div>
<div className="frow"><div className="fl"><label htmlFor="ipc">Postcode where the bike is kept</label><input id="ipc" required placeholder="e.g. M1 1AA" style={{ textTransform: 'uppercase' }} /></div><div className="fl sel"><label htmlFor="icov">Cover</label><select id="icov"><option>Fully comprehensive</option><option>Third party, fire &amp; theft</option><option>Third party only</option></select><Icon name="down" /></div></div>
<div className="frow"><div className="fl"><label htmlFor="iem">Email</label><input id="iem" required type="email" placeholder="you@example.com" /></div><div className="fl"><label htmlFor="imb">Mobile</label><input id="imb" required placeholder="07..." /></div></div>
<label className="chk"><input type="checkbox" name="insuranceContactConsent" required />I agree to GearUp contacting me about this enquiry. See our <Link href="/legal/privacy">privacy notice</Link>.</label>
<button className="btn btn-red" type="submit">Request insurance help <Icon name="right" /></button>
</div>
</LeadForm>
</div>
<aside className="stick">
<div className="summary">
<h3 className="disp" style={{ fontSize: '30px' }}>Before you collect</h3>
<ul className="clist mt1" style={{ color: '#e2e2e6' }}><li><Icon name="check" />Ask us for your bike’s registration and details</li><li><Icon name="check" />Confirm cover with your chosen insurer</li><li><Icon name="check" />Discuss the collection date with our team</li><li><Icon name="check" />Send a question without requesting a policy</li></ul>
<p className="note">Online insurance comparison is not connected. Submitting this enquiry does not provide insurance cover.</p>
</div>
</aside>
</div>
</div>
</section>
<section className="sec paper">
<div className="wrap">
<div className="sh"><div><span className="tag">Good to know</span><h2 className="disp">Insurance <em>FAQs</em></h2></div></div>
<FaqList section="insurance" openFirst />
</div>
</section>

    </div>
  );
}
