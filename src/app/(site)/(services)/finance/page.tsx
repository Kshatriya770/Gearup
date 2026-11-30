import { getServiceContent } from '@/server/services/cms';
import type { Metadata } from 'next';
import { getBusiness, pageMetadata } from '@/server/services/cms';
import { getPublicBikes } from '@/server/services/bikes';
import { gbp, monthlyPayment } from '@/lib/format';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { StockBikeField } from '@/components/forms/StockBikeField';
import { LeadForm } from '@/components/forms/LeadForm';
import { FinanceCalculator } from '@/components/finance/FinanceCalculator';
import { Icon } from '@/components/ui/Icon';
import '@/styles/pages/finance.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/finance', {
  title: 'Motorbike Finance',
  description: 'Spread the cost of your next used motorbike. Check your eligibility, work out your monthly payments and apply online. 19.9% APR representative, subject to status.',
});
}

export default async function FinancePage({ searchParams }: { searchParams: Promise<{ bike?: string | string[] }> }) {
  const [content, biz] = await Promise.all([getServiceContent("finance"), getBusiness()]);
  const { copy } = content;
  const [bikes, query] = await Promise.all([getPublicBikes(), searchParams]);
  const available = bikes.filter((bike) => bike.status === 'available');
  const cheapest = bikes.length ? Math.min(...bikes.map((b) => b.price)) : 0;
  return (
    <div className="pg-finance" style={{ display: 'contents' }}>


<section className="phero">
<div className="slab" aria-hidden="true"></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Finance</span></div>
<h1 className="disp">{copy.heroHeading} <em>{copy.heroAccent}</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ctas">
<a href="#apply" className="btn btn-red">{copy.eligibilityButton} <Icon name="right" /></a>
<a href="#calc" className="btn btn-ghost">{copy.calculatorButton}</a>
</div>
</div>
<div className="pbox"><b>19.9%</b><small>APR representative.{cheapest > 0 && ` Bikes from ${gbp(cheapest)}, or about ${gbp(Math.round(monthlyPayment(cheapest, 48)))} a month.`} Finance subject to status and affordability.</small></div>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.comparisonTag}</span><h2 className="disp">{copy.comparisonHeading} <em>{copy.comparisonAccent}</em></h2><p>{copy.comparisonIntro}</p></div><a href="#faq" className="lnk">{copy.questionsLink} <Icon name="right" /></a></div>
<div className="hpcp">
<article className="icard red">
<span className="tagx">{copy.hpBadge}</span>
<h3 className="mt1">{copy.hpTitle} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.hpAbbreviation}</em></h3>
<p>{copy.hpIntro}</p>
<ul className="clist">
<li><Icon name="check" />{copy.hpPayments}</li>
<li><Icon name="check" />{copy.hpMileage}</li>
<li><Icon name="check" />{copy.hpOwnership}</li>
<li><Icon name="check" />{copy.hpDeposit}</li>
</ul>
<p className="for"><b>{copy.hpAudienceLabel}</b> {copy.hpAudience}</p>
</article>
<article className="icard ink">
<span className="tagx">{copy.pcpBadge}</span>
<h3 className="mt1">{copy.pcpTitle} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.pcpAbbreviation}</em></h3>
<p>{copy.pcpIntro}</p>
<ul className="clist">
<li><Icon name="check" />{copy.pcpPayments}</li>
<li><Icon name="check" />{copy.pcpOptions}</li>
<li><Icon name="check" />{copy.pcpMileage}</li>
<li><Icon name="check" />{copy.pcpAvailability}</li>
</ul>
<p className="for"><b>{copy.pcpAudienceLabel}</b> {copy.pcpAudience}</p>
</article>
</div>
<ol className="how mt3">
<li><span className="ic"><Icon name="search" /></span><h4><small>Step 01</small>{copy.chooseBikeTitle}</h4><p>{copy.chooseBikeDetails}</p></li>
<li><span className="ic"><Icon name="doc" /></span><h4><small>Step 02</small>{copy.eligibilityStepTitle}</h4><p>{copy.eligibilityStepDetails}</p></li>
<li><span className="ic"><Icon name="phone" /></span><h4><small>Step 03</small>{copy.decisionTitle}</h4><p>{copy.decisionDetails}</p></li>
<li><span className="ic"><Icon name="key" /></span><h4><small>Step 04</small>{copy.signTitle}</h4><p>{copy.signDetails}</p></li>
</ol>
</div>
</section>
<section className="sec dark" id="calc">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.calculatorTag}</span><h2 className="disp">{copy.calculatorHeading} <em>{copy.calculatorAccent}</em></h2><p>Move the sliders. Figures are a guide based on HP at 19.9% APR representative. Your actual rate depends on your circumstances.</p></div></div>
<div className="fx-calc">
<div>
<FinanceCalculator />
<p className="rep">Calculator figures are for illustration only and are not an offer of credit. Finance subject to status and affordability. Over 18s and UK residents only.</p>
</div>
<div className="fx-side">
<div className="icard dk"><div className="ic red"><Icon name="tag" /></div><h3>{copy.depositCardTitle}</h3><p>{copy.depositCardDetails}</p><Link href="/part-exchange" className="lnk mt1" style={{ color: '#fff' }}>{copy.valuationLink} <Icon name="right" /></Link></div>
<div className="icard dk"><div className="ic"><Icon name="search" /></div><h3>{copy.budgetCardTitle}</h3><p>{copy.budgetCardDetails}</p>
<ul className="clist">{[100, 150, 200].map((budget) => { const count = available.filter((bike) => monthlyPayment(bike.price, 48) <= budget).length; return <li key={budget}><Icon name="check" />Up to £{budget} a month: {count} {count === 1 ? 'bike' : 'bikes'}</li>; })}</ul>
<Link href="/used-bikes" className="lnk mt2" style={{ color: '#fff' }}>{copy.stockLink} <Icon name="right" /></Link></div>
</div>
</div>
</div>
</section>
<section className="sec paper" id="apply">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.applicationTag}</span><h2 className="disp">{copy.applicationHeading} <em>{copy.applicationAccent}</em></h2><p>{copy.applicationIntro}</p></div></div>
<div className="split">
<LeadForm
  type="finance"
  className="formcard"
  success={
    <>
      <h2>{copy.confirmationHeading}</h2>
      <div className="success mt2">
        <Icon name="check" />{copy.confirmationMessage}</div>
      <Link href="/used-bikes" className="btn btn-ink mt2">{copy.confirmationLink}</Link>
    </>
  }
>
<h2>{copy.applicationFormHeading}</h2>
<p>{copy.requiredFieldsNote}</p>
<div className="softnote mt2"><Icon name="info" /><span><b>Checking your eligibility</b> uses a soft search where the lender offers one, which is not visible to other lenders. A full credit check is only made if you choose to go ahead with an application. We will tell you before that happens.</span></div>
<div className="fsec"><h3><span>01</span>The bike</h3>
<div className="frow mt2">
<StockBikeField bikes={bikes} requestedSlug={query.bike} id="fb" />
<div className="fl"><label htmlFor="fd">Deposit (optional)</label><input id="fd" placeholder="£0" inputMode="numeric" /><small>Include any part-exchange value.</small></div>
</div>
<div className="mt2"><span className="lbl fxl">Type of finance</span>
<div className="radios"><label className="rcard on"><input type="radio" name="ft" defaultChecked /><span className="dot"></span><span><b>Hire purchase</b><small>Own it at the end</small></span></label><label className="rcard"><input type="radio" name="ft" /><span className="dot"></span><span><b>PCP</b><small>Where available</small></span></label><label className="rcard"><input type="radio" name="ft" /><span className="dot"></span><span><b>Not sure</b><small>Help me choose</small></span></label></div>
</div>
</div>
<div className="fsec"><h3><span>02</span>About you</h3>
<div className="form mt2">
<div className="frow three"><div className="fl"><label htmlFor="ftt">Title</label><div className="sel"><select id="ftt"><option>Mr</option><option>Mrs</option><option>Ms</option><option>Miss</option><option>Mx</option><option>Dr</option></select><Icon name="down" /></div></div><div className="fl"><label htmlFor="ffn">First name</label><input id="ffn" required placeholder="First name" /></div><div className="fl"><label htmlFor="fln">Last name</label><input id="fln" required placeholder="Last name" /></div></div>
<div className="frow three"><div className="fl"><label htmlFor="fdob">Date of birth</label><input id="fdob" required placeholder="DD / MM / YYYY" /></div><div className="fl"><label htmlFor="fem">Email</label><input id="fem" required type="email" placeholder="you@example.com" /></div><div className="fl"><label htmlFor="fmb">Mobile</label><input id="fmb" required placeholder="07..." /></div></div>
<div className="frow"><div className="fl"><label htmlFor="fms">Marital status</label><div className="sel"><select id="fms" required><option value="">Please choose</option><option>Single</option><option>Married or civil partnership</option><option>Living with partner</option><option>Separated or divorced</option><option>Widowed</option></select><Icon name="down" /></div></div><div className="fl"><label htmlFor="fdep">Dependants</label><div className="sel"><select id="fdep"><option>0</option><option>1</option><option>2</option><option>3</option><option>4 or more</option></select><Icon name="down" /></div></div></div>
<div className="fl"><label htmlFor="flic">Licence held</label><div className="sel"><select id="flic"><option>Full A licence</option><option>A2 licence</option><option>A1 licence</option><option>CBT only</option><option>Provisional, taking test</option></select><Icon name="down" /></div></div>
</div>
</div>
<div className="fsec"><h3><span>03</span>Your address</h3>
<div className="form mt2">
<div className="fl"><label htmlFor="fpc">Postcode</label><input id="fpc" required placeholder="e.g. M1 1AA" autoComplete="postal-code" style={{ textTransform: 'uppercase' }} /><small>Enter your address below.</small></div>
<div className="fl"><label htmlFor="fa1">Address</label><input id="fa1" required placeholder="House number and street" /></div>
<div className="frow"><div className="fl"><label htmlFor="fty">Town or city</label><input id="fty" required placeholder="Town or city" /></div><div className="fl"><label htmlFor="fres">Residential status</label><div className="sel"><select id="fres"><option>Homeowner</option><option>Renting</option><option>Living with parents</option><option>Council or housing association</option><option>Other</option></select><Icon name="down" /></div></div></div>
<div className="frow"><div className="fl"><label htmlFor="fyy">Time at address: years</label><input id="fyy" required placeholder="Years" inputMode="numeric" /></div><div className="fl"><label htmlFor="fmm">Months</label><input id="fmm" required placeholder="Months" inputMode="numeric" /><small>Under 3 years? We will ask for your previous address.</small></div></div>
</div>
</div>
<div className="fsec"><h3><span>04</span>Employment and income</h3>
<div className="form mt2">
<div className="frow"><div className="fl"><label htmlFor="fes">Employment status</label><div className="sel"><select id="fes"><option>Full-time employed</option><option>Part-time employed</option><option>Self-employed</option><option>Retired</option><option>Student</option><option>Not working</option></select><Icon name="down" /></div></div><div className="fl"><label htmlFor="foc">Job title (if employed)</label><input id="foc" placeholder="e.g. Electrician" /></div></div>
<div className="frow"><div className="fl"><label htmlFor="femp">Employer (if employed)</label><input id="femp" placeholder="Employer name" /></div><div className="fl"><label htmlFor="fet">Time with employer</label><div className="sel"><select id="fet"><option>Under 1 year</option><option>1 to 2 years</option><option>3 to 5 years</option><option>Over 5 years</option></select><Icon name="down" /></div></div></div>
<div className="frow"><div className="fl"><label htmlFor="finc">Monthly take-home pay</label><input id="finc" required placeholder="£" inputMode="numeric" /><small>After tax and National Insurance.</small></div><div className="fl"><label htmlFor="fout">Monthly rent or mortgage</label><input id="fout" required placeholder="£" inputMode="numeric" /><small>Your share only.</small></div></div>
</div>
</div>
<div className="fsec"><h3><span>05</span>Consent</h3>
<div className="form mt2">
<label className="chk"><input type="checkbox" name="financeEligibility" required />I confirm I am 18 or over, a UK resident, and the details I have given are true and complete.</label>
<label className="chk"><input type="checkbox" name="financeSearch" required />I agree that GearUp and its lending partners may check my eligibility using a soft search, and I understand a full credit check will only be made if I choose to apply.</label>
<label className="chk"><input type="checkbox" name="privacyAcknowledged" required /><span>I have read the <Link href="/legal/privacy" style={{ textDecoration: 'underline' }}>privacy notice</Link> and understand how my details will be used.</span></label>
<label className="chk"><input type="checkbox" />Send me offers and new stock by email or text (optional).</label>
<button className="btn btn-red" type="submit">{copy.submitButton} <Icon name="right" /></button>
<div className="secure"><Icon name="lock" />Your details are encrypted and sent securely.</div>
</div>
</div>
</LeadForm>
<aside className="stick">
<div className="elig">
<h3>{copy.eligibilityCardHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.eligibilityCardAccent}</em></h3>
<p style={{ color: '#b9b9c0', marginTop: '8px', fontSize: '15px' }}>{copy.eligibilityCardIntro}</p>
<ul className="clist">
<li><Icon name="check" />{copy.ageRequirement}</li>
<li><Icon name="check" />{copy.residencyRequirement}</li>
<li><Icon name="check" />{copy.bankRequirement}</li>
<li><Icon name="check" />{copy.incomeRequirement}</li>
<li><Icon name="check" />{copy.licenceRequirement}</li>
</ul>
<div className="need"><b>{copy.documentsHeading}</b>
<ul><li><Icon name="doc" />{copy.licenceDocument}</li><li><Icon name="home" />{copy.addressDocument}</li><li><Icon name="card" />{copy.bankDocument}</li></ul>
</div>
</div>
<div className="icard mt1"><div className="h4" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><span style={{ color: 'var(--red)' }} className="icwrap"><Icon name="info" /></span>{copy.creditHistoryHeading}</div><p style={{ fontSize: '15px' }}>{copy.creditHistoryDetails}</p></div>
<div className="icard mt1"><div className="h4" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><span style={{ color: 'var(--red)' }} className="icwrap"><Icon name="phone" /></span>{copy.phoneSupportHeading}</div><p style={{ fontSize: '15px' }}>{copy.phoneSupportDetails}</p><Link href="/contact" className="lnk mt1">{copy.contactLink} <Icon name="right" /></Link></div>
</aside>
</div>
</div>
</section>
<section className="sec">
<div className="wrap repx">
<div>
<div className="sh" style={{ marginBottom: '24px' }}><div><span className="tag">{copy.exampleTag}</span><h2 className="disp">{copy.exampleHeading} <em>{copy.exampleAccent}</em></h2><p>Hire purchase on a 2018 Triumph Street Triple RS, £0 deposit, over 48 months.</p></div></div>
<div style={{ overflowX: 'auto' }}><table className="ptable">
<thead><tr><th>Item</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
<tbody>
<tr><td>Cash price</td><td><b>£6,495.00</b></td></tr>
<tr><td>Deposit</td><td><b>£0.00</b></td></tr>
<tr><td>Total amount of credit</td><td><b>£6,495.00</b></td></tr>
<tr><td>Duration of agreement<small>Monthly payments</small></td><td><b>48 months</b></td></tr>
<tr className="big"><td>Monthly payment</td><td><b>£191.77</b></td></tr>
<tr><td>Total charge for credit</td><td><b>£2,709.73</b></td></tr>
<tr><td>Total amount payable</td><td><b>£9,204.73</b></td></tr>
<tr><td>Fixed rate of interest</td><td><b>18.29% p.a.</b></td></tr>
<tr className="big"><td>Representative APR</td><td><b>19.9% APR</b></td></tr>
</tbody>
</table></div>
</div>
<div>
<div className="notice" style={{ marginTop: '6px' }}><Icon name="info" /><span>Finance is subject to status and affordability. Applicants must be 18 or over and UK residents. Terms and conditions apply. Rates offered depend on your circumstances and may differ from the representative example.</span></div>
<div className="prose" style={{ marginTop: '10px' }}>
<p>{copy.brokerDisclosure}</p>
{biz.legalLine && <p style={{ color: 'var(--mut)', fontSize: '15px' }}>{biz.legalLine}</p>}
</div>
<div className="icard mt2" style={{ background: 'var(--paper)', borderColor: 'var(--paper)' }}>
<h3 style={{ marginTop: 0 }}>{copy.reservationTitle}</h3>
<p>{copy.reservationDetails}</p>
<div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '16px' }}><Link href="/used-bikes" className="btn btn-red">{copy.reservationStockLink}</Link><Link href="/faq#buying" className="btn btn-ink">{copy.reservationHelpLink}</Link></div>
</div>
</div>
</div>
</section>
<section className="sec paper" id="faq">
<div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.2fr)', gap: '50px' }} id="faqgrid">
<div><span className="sh"><span className="tag">{copy.faqTag}</span></span><h2 className="disp" style={{ fontSize: '64px', marginTop: '12px' }}>{copy.faqHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.faqAccent}</em></h2><p className="muted" style={{ marginTop: '12px', fontSize: '17px' }}>{copy.faqIntro}</p><Link href="/faq" className="btn btn-ink mt2">{copy.faqLink} <Icon name="right" /></Link></div>
<FaqList section="finance" openFirst />
</div>
</section>

    </div>
  );
}
