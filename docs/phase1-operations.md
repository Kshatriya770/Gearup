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
- `gearup-media-videos`: 50 MiB maximum stored file, MP4/MOV/WebM.
- `gearup-enquiries`: private customer valuation photos. Never make this bucket public.

`node --import tsx scripts/setup-staff-media.ts` checks configuration. Add `--apply` to create missing buckets with the prescribed restrictions. It does not change private enquiry storage. A service role key stays on the server. Browser uploads receive a signed URL for one random object path.

The current project has a 50 MiB global file limit. The original 500 MB video promise is not satisfied by this account. Use a YouTube link for larger videos; a plan/provider change requires a separate decision. Document clean-up is local image processing with a preview, not an external AI service.

## Accessories

The eight unchanged design samples are hidden rather than deleted. Staff can edit each actual product's name, photos, prices, sizes and stock, then enable **Show in the shop**. Empty shop wording directs visitors to enquire. Fixed sample bundles/prices have been removed from the page. Production checkout still requires Stripe before commercial launch.

Routine database seeds no longer insert demo stock automatically or overwrite product edits. Explicit `--samples` is restricted to a local development database. Do not run demo seeds on production.

## Service content and menus

Use **Website → Services** to edit the introductions and additional plain-text details for Finance, Insurance, Part exchange, Sell your bike, Workshop, Delivery, Warranty and About. Workshop also has nine price fields: leave a field blank to show an enquiry link, or enter a confirmed price. Saving refreshes the matching public page. Fixed headings, form labels and existing layout paragraphs are still maintained in code; this is not an unrestricted page builder.

Use **Website → Navigation** to edit labels, order and visibility separately for the desktop menu, mobile menu and two footer columns. Destinations stay limited to existing routes. At least one link per menu must remain visible. The separate Legal & Policies footer link stays available.

Insurance forms collect an enquiry for GearUp, with consent to contact and no claim of automatic insurer sharing. Stock-interest requests enter the CRM for staff review; they do not promise automatic matching or silently opt customers into general marketing.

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
