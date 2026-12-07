import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/PrintButton";
import { reportFromAutoCheck, type CheckStatus } from "@/lib/one-auto";
import { requireStaff } from "@/server/auth";
import { db } from "@/server/db";
import { getBusiness } from "@/server/services/cms";
import "./report.css";

export const metadata: Metadata = { title: "Vehicle history check" };

const icon: Record<CheckStatus, string> = { clear: "✓", warn: "!", info: "i" };
const label: Record<CheckStatus, string> = {
  clear: "Clear",
  warn: "Attention",
  info: "Info",
};

/**
 * GearUp-branded Experian AutoCheck report (Rahim, 7 Dec): red and black with the GearUp logo.
 * Built from the saved One Auto response, so it can be printed or saved as a PDF at any time.
 */
export default async function HistoryCheckReport({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff();
  const { id } = await params;
  const [check, biz] = await Promise.all([
    db.vehicleCheck.findUnique({
      where: { id },
      include: {
        bike: {
          select: {
            id: true,
            year: true,
            make: true,
            model: true,
            mileage: true,
          },
        },
      },
    }),
    getBusiness(true),
  ]);
  if (!check) notFound();

  const report = reportFromAutoCheck(check.result, {
    registration: check.registration,
    vin: check.vin,
  });
  const when = check.createdAt.toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  });
  const plate =
    report.registration.length > 4
      ? `${report.registration.slice(0, -3)} ${report.registration.slice(-3)}`
      : report.registration;
  const problems = report.sections.filter((s) => s.status === "warn");
  // keepers and previous searches are fully covered by their summary line, so only the other records get a details block
  const footer = footerFor(report.dataDate, biz);
  const details = report.sections.filter(
    (s) =>
      s.status !== "clear" &&
      !["keepers", "searches"].includes(s.key) &&
      s.rows.some((r) => r.length),
  );

  return (
    <div className="hc-wrap">
      <div className="ptools">
        {check.bike ? (
          <a href={`/admin/stock/${check.bike.id}`}>← Back to bike</a>
        ) : (
          <span />
        )}
        <PrintButton />
      </div>

      <article className="hc">
        {!check.live && (
          <div className="hc-sample">
            Sample: One Auto test data, not a real vehicle
          </div>
        )}
        <header className="hc-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/images/logo/gearup-logo.webp"
            alt="GearUp Motorcycles"
            className="hc-logo"
          />
          <div className="hc-contact">
            <b>{biz.phone}</b>
            <span>gearupmotorcycles.co.uk</span>
          </div>
        </header>

        <section className="hc-title">
          <div>
            <small>Vehicle history check</small>
            <h1>
              {check.bike
                ? `${check.bike.year} ${check.bike.make} ${check.bike.model}`
                : "History report"}
            </h1>
            <p>
              Checked {when} · Report {check.id.slice(-8).toUpperCase()}
            </p>
          </div>
          <div className="hc-plate">{plate}</div>
        </section>

        <section
          className={`hc-verdict ${report.clear ? "is-clear" : "is-warn"}`}
        >
          <span className="hc-verdict-icon">{report.clear ? "✓" : "!"}</span>
          <div>
            <h2>
              {report.clear
                ? "No problems found"
                : `${problems.length} problem${problems.length === 1 ? "" : "s"} found`}
            </h2>
            <p>
              {report.clear
                ? "No outstanding finance, stolen, write-off, high risk, scrapped or exported records."
                : `Recorded: ${problems.map((p) => p.title.toLowerCase()).join(", ")}. See the details below.`}
            </p>
          </div>
        </section>

        <section className="hc-grid">
          {report.sections.map((s) => (
            <div key={s.key} className={`hc-item s-${s.status}`}>
              <span className="hc-dot">{icon[s.status]}</span>
              <div>
                <b>{s.title}</b>
                <span>{s.summary}</span>
              </div>
              <em>{label[s.status]}</em>
            </div>
          ))}
        </section>

        <section className="hc-block">
          <h3>Vehicle details</h3>
          <dl className="hc-dl">
            {report.vehicle.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {details.map((s, index) => {
          const block = (
            <section key={s.key} className={`hc-block s-${s.status}`}>
              <h3>{s.title}</h3>
              {s.rows
                .filter((r) => r.length)
                .map((r, i) => (
                  <dl key={i} className="hc-dl hc-record">
                    {r.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                ))}
            </section>
          );
          // keep the footer on the same page as the last block when printing
          return index === details.length - 1 ? (
            <div key={s.key} className="hc-end">
              {block}
              {footer}
            </div>
          ) : (
            block
          );
        })}
        {!details.length && footer}
      </article>
    </div>
  );
}

const footerFor = (
  dataDate: string | undefined,
  biz: { phone: string; email: string },
) => (
  <footer className="hc-foot">
    <p>
      Data supplied by Experian AutoCheck through One Auto API
      {dataDate ? `, records updated ${dataDate}` : ""}. This report shows what
      was recorded at the time of the check. Check the VIN and frame number
      against the V5C before buying or selling.
    </p>
    <p>
      <b>GearUp Motorcycles</b> · {biz.phone} · {biz.email} ·
      gearupmotorcycles.co.uk
    </p>
  </footer>
);
