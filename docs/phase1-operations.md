# Phase 1 operating and handover notes

Review site: https://gearup-umber.vercel.app/
Staff sign-in: https://gearup-umber.vercel.app/admin/login

## Stock and recorded checks

Use **Stock → bike** for price, status, visibility, descriptions and media. The first main photo is the listing image; Detailed pictures and Receipts & invoices have separate sections. Confirm ownership/privacy before publishing receipts. The frame is optional and should be disabled for images already carrying the GearUp frame.

HPI and inspection statements now depend on a recorded past check date and supporting reference. The imported generic history/inspection claims are withheld from public pages and print sheets. This preserves the source records in the DMS. A reference is a staff attestation: it does not purchase an HPI report or establish a completed provider integration. Keep the actual evidence with the bike's records. There is no verified 120-point checklist in the supplied files.

Print Bike produces the printable sheet and QR code. Use the browser Print/Save as PDF function.

## Media storage

Existing public photos remain accessible. New stock, document, product, promo, cutout and hero uploads use authenticated signed uploads into separate public Supabase media buckets:

- `gearup-media-images`: 8 MiB maximum stored file, JPEG/PNG/WebP.
- `gearup-media-videos` accepts MP4, MOV and WebM. The staff form reads the bucket limit and supports up to 500 MiB. The verified project and bucket limits on 30 November 2026 were both 50 MiB.
- `gearup-enquiries`: private customer valuation photos. Never make this bucket public.

`node --import tsx scripts/setup-staff-media.ts` checks configuration. Add `--apply` to create missing buckets with the prescribed restrictions. It does not change private enquiry storage. A service role key stays on the server. Browser uploads receive a signed URL for one random object path.

Video files upload in signed 6 MiB chunks directly from the browser. Keep the tab open while it retries an interrupted transfer. Staff can paste a YouTube or Vimeo link for a larger recording.

To enable 500 MiB (524,288,000 bytes), the account owner must first confirm their Supabase plan supports it and set the project's global file size limit to at least 524,288,000 bytes. Free projects have a 50 MiB ceiling. Supabase Pro starts at US$25 per organization per month. [Storage limits](https://supabase.com/docs/guides/storage/uploads/file-limits) · [Pricing](https://supabase.com/pricing)

Run `node --import tsx scripts/setup-staff-media.ts --large-videos` to check readiness, then add `--apply` to enable the larger video bucket. The command verifies the global cap before writing. It checks the image bucket and retains its 8 MiB limit. After the change, reopen the stock editor to pick up the new limit. The setup token requires `storage_config_read` for the readiness check and belongs in the setup environment only.

Document clean-up uses local image processing with a preview.

## Accessories

The eight unchanged design samples are hidden rather than deleted. Staff can edit each actual product's name, photos, prices, sizes and stock, then enable **Show in the shop**. Empty shop wording directs visitors to enquire. Fixed sample bundles/prices have been removed from the page. Production checkout still requires Stripe before commercial launch.

Routine database seeds no longer insert demo stock automatically or overwrite product edits. Explicit `--samples` is restricted to a local development database. Do not run demo seeds on production.

## Service content and menus

Use **Website → Services** to edit headings, section descriptions, call-to-action labels, lists, introductions and additional details for Finance, Insurance, Part exchange, Sell your bike, Workshop, Delivery, Warranty and About. Choose a page, expand the relevant section, then save. Workshop also has nine price fields: leave a field blank to show an enquiry link, or enter a confirmed price. Saving refreshes the matching public page. About and Sell your bike reviews now come from **Website → Reviews**, not separate sample quotations. Delivery's three questions are edited in Services; the FAQ hub has its own managed FAQ records.

Use **Website → Page content** for Home, Motorbikes, Contact, the FAQ hub, the Blog landing page, Accessories and the Legal hub. This includes home valuation panels, stock promotional text, buttons and policy summaries. Counts and prices come from current stock, while phone/email details use **Business details**. Individual article and policy bodies still use their existing dedicated editors. Required form fields, consent declarations, finance disclosures, filter values and calculations remain protected in code; these editors change content inside the existing design, not arbitrary HTML or page structure.

Both page editors reject a save if another editor has changed that page since it was opened. Copy your changes, reload and reapply them to the current version. Blank, omitted or overlong content is rejected. Use a field's **Use default** button and save to remove its override. No existing stored service introduction or confirmed rate is overwritten by this release.

Use **Website → Navigation** to edit labels, order and visibility separately for the desktop menu, mobile menu and two footer columns. Destinations stay limited to existing routes. At least one link per menu must remain visible. The separate Legal & Policies footer link stays available.

Insurance forms collect an enquiry for GearUp, with consent to contact and no claim of automatic insurer sharing. Stock-interest requests enter the CRM for staff review; they do not promise automatic matching or silently opt customers into general marketing.

## Recently viewed bikes

The stock listing and bike pages can show up to six recently viewed bikes. The browser stores only slugs after the visitor accepts the updated optional-storage choice. Essential only leaves history off; choosing it later or using Clear history removes the stored list. Existing acceptance of the old analytics-only banner does not automatically enable this new preference. Prices and availability are resolved from current public stock, and the currently open bike is excluded. History is not sent to an analytics service. Cookie/privacy source drafts describe this feature; their publication still requires the normal policy approval.

## Monitoring and backups

`/api/health` returns HTTP 200 only after a bounded database connectivity check; failures return a generic HTTP 503. No credentials, customer records or connection details are returned. Next request errors record only the route template, error type and digest in Vercel logs.

The GitHub Actions operations workflow checks health and the used-bike page every 30 minutes, with manual dispatch available. GitHub schedules are best-effort, not an uptime SLA. Failed jobs appear in Actions; account notification preferences determine who receives alerts. A dedicated external alert destination has not been configured.

The database backup job is gated by repository variable `GEARUP_BACKUPS_ENABLED=true`. It requires these Actions secrets:

- `GEARUP_BACKUP_DATABASE_URL`: approved session/direct Postgres URL, not the transaction pooler.
- `GEARUP_SUPABASE_URL`
- `GEARUP_SUPABASE_SERVICE_ROLE_KEY`

The job runs daily at 01:07 UTC, exports the application `public` schema, uploads only to a private `gearup-backups` bucket, verifies its SHA-256 after reading it back and retains seven daily copies. No dump is attached to a public GitHub artifact. This is a same-provider application backup, not independent disaster recovery. It excludes storage file bytes and Supabase-managed schemas, roles and platform settings. A separate media/off-site backup decision remains necessary.

Manual invocation: set `BACKUP_DATABASE_URL` explicitly and run `node scripts/backup-database.mjs --upload --output-dir=/private/backup/path`. Do not paste credentials into shell history. Without `--upload`, it only creates a local dump. Restore into a newly created isolated database and compare row counts and required constraints; never test restoration over production or an existing project database. Keep dumps and credentials outside git.

As of the initial 30 November configuration check, Supabase returned no available platform backups and PITR was disabled. Record the actual backup/restore approval and test result in the release report; the existence of this script alone is not proof of recovery.

## Publication and remaining handover

Policy drafts remain unpublished. Use the supplied policy checklist to obtain the registered business details, confirmed finance/insurance status, actual warranty and cancellation/delivery terms. Do not replace placeholders with guesses or publish unapproved claims.

Still required before Phase 1 acceptance: production email service and verified sender; Stripe account/webhook configuration and real end-to-end payment validation; confirmed accessory range and final launch stock; approved policies and rates; client review. Vehicle-spec lookup, paid cap hpi reports and insurance affiliate access are separate provider-dependent integrations.

Domain cutover needs confirmation of the intended domain, DNS access, an old-URL inventory and timing. Existing `.html` legacy redirects are supported. Do not guess redirects for unknown old WordPress URLs. Before cutover verify canonical URL/auth origin, SSL, redirects, transactional links, email DNS and a rollback record of existing DNS.

Handover should demonstrate stock/media, enquiries/CRM, products, CMS, print sheets and operational checks. Confirm Rahim owns or has suitable access to the repository, Vercel, Supabase, payment and mail providers. Full staff-account management remains Phase 2. Training and client acceptance have not happened merely because this guide exists.
