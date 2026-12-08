# Phase 1 follow-up — 8 December 2026

This change connects the existing stock, purchase/cost, enquiry, viewing-request and customer records. It does not introduce workshop boards, invoicing, advanced profit reports, marketplace feeds, staff administration or appointment scheduling.

## Included

- Bike overview with actual recorded lifecycle dates, purchase context, linked enquiries/reservations, recent recorded activity and contextual section navigation. Forms remain mounted when changing sections.
- Stock Book with search, status/purchase-date filters, integer-pence totals, unknown purchase values and a staff-only, spreadsheet-safe CSV export.
- Basic cost correction, including an atomic stale-edit check; purchase and sale amounts accept pence. Margin labels explicitly exclude VAT calculations.
- Stock age starts with acquisition where known, stops at recorded sale and shows unknown when a sold date is missing.
- Viewing requests retain the customer's submitted date/time preferences. Enquiries and customer profiles link to related records. Dashboard activity comes from actual audit entries.
- Quotezone header advertisement using the exact supplied affiliate URL, visible Ad/commission disclosure and no third-party script. It is enabled only when the insurance notice is published.
- Replaced the obsolete IAR draft with an affiliate information notice. The former insurance enquiry form redirects to that notice. The CMS links staff to its legal-page editor.

## Validation

- TypeScript and ESLint passed; 67 tests passed.
- Optimized production build passed.
- Desktop and 390px browser checks: purchase/cost saves, filtered CSV values, unsaved fields across sections, invalid-field focus, viewing preferences, enquiry notes, customer reservations and dashboard activity.
- Anonymous/customer access checks on changed pages and CSV, direct RSC request and a replayed cost server action.
- Two staff tabs: a stale cost edit is rejected without overwriting the newer amount.
- Mobile Stock Book scrolling and cost editing inspected visually; corrected inherited table/header styles.
- Insurance draft/published gate, redirect, exact affiliate URL, disclosure and absence of pre-click Quotezone/Seopa requests checked locally. The local notice was restored to its unpublished draft afterwards.
- QA records were created only in gearup_local and removed after testing. No customer messages, real payments or paid vehicle lookups were generated.

Detailed browser results and screenshots are in the workspace report `reports/gearup-phase1-2026-12-08/` (outside this repository).

## Information still required

The insurance notice cannot be published accurately until GearUp's legal owner, company number or sole-trader status, and business/registered address are provided. These fields are blank in the production CMS. The other legal policies also remain unpublished; production has nine available bikes and eight active accessory products requiring the existing final content/stock acceptance. This change is not a declaration that client acceptance or public launch is complete.

The public coming-soon gate remains enabled. Existing payment/email configuration and One Auto sandbox mode are unchanged. A release does not itself switch on paid checks or authorize a live payment test.

## Insurance sources

- Client-supplied **Seopa Affiliate – External Guidelines**: header links permitted, supplied artwork must not be recreated, ad and commission disclosures required, no insurance advice or invented appointed-representative status.
- [Quotezone legal information](https://www.quotezone.co.uk/about/legal) and [Quotezone IDD](https://www.quotezone.co.uk/idd/QuotezoneIDD.pdf): Seopa identity, FCA reference and comparison-service role.
- [Quotezone privacy notice](https://www.quotezone.co.uk/about/privacy-policy): external provider's handling of information.
- [ASA affiliate guidance](https://www.asa.org.uk/advice-online/affiliate-marketing.html): advertising must be identifiable before interacting with affiliate content.

The completed copy is in `prisma/legal-drafts/insurance.md` and Admin → Website → Terms & privacy. It makes no promise that GearUp's advertisement guarantees cover or FSCS compensation.

## Post-deployment timestamp fix

The live legal editor exposed a hydration mismatch because its save timestamp used the server/browser default timezone. Reproduced with a UTC production server and browsers in Kolkata and Los Angeles, then fixed admin client timestamps to use Europe/London consistently. The production build, lint and 67 tests passed again; the UTC-server browser check passes in London, Kolkata and Los Angeles. This also prevents date-boundary mismatches in the existing review, history-check and order-stage components.
