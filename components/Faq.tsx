import type { ReactNode } from "react";
import { FAQ, RELATED, SITE } from "@/lib/seo";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE.url}#app`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.tagline,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isPartOf: { "@type": "WebSite", name: "NYC Now", url: "https://nycnow.app/" },
      publisher: { "@type": "Organization", name: "Drevic", url: "https://drevic.com" },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}#faq`,
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const CYCLE: Array<[string, string, string]> = [
  ["First inspection, 0 to 13 points", "A", "11 to 13 months"],
  ["Reinspection, 0 to 13 points", "A", "5 to 7 months, or 3 to 5 if the first score was 28 or more"],
  ["Reinspection, 14 to 27 points", "B or Grade Pending", "5 to 7 months, or 3 to 5 if the first score was 28 or more"],
  ["Reinspection, 28 points or more", "C or Grade Pending", "3 to 5 months"],
];

// Places per violation code at 2026 inspections with the action "Establishment Closed by DOHMH".
// Counted from data.cityofnewyork.us/resource/43nn-pn8j, data through 2026-12-26.
const CLOSING: Array<[string, number]> = [
  ["Conditions that can attract or harbor rodents, insects or other pests", 410],
  ["Food, supplies or equipment not protected from contamination", 314],
  ["Non-food surfaces or equipment not kept clean, or poorly made or placed", 264],
  ["Evidence of mice or live mice", 233],
  ["Cold food held too warm", 221],
  ["Plumbing, drainage or sewage problems", 208],
  ["Hot food not held at 140 °F or above", 178],
  ["Filth flies or other nuisance pests", 170],
];

const h2 = "dk-display text-[2rem]";
const link = "font-semibold text-[var(--c-accent)] hover:underline";
const cell = "py-3 pr-3 align-top last:pr-0 sm:pr-6";

/** Server-rendered questions, related tools and structured data, shown above the footer. */
export default function Faq(): ReactNode {
  return (
    <>
      <section aria-labelledby="cycle-heading" className="mt-14">
        <h2 id="cycle-heading" className={h2}>
          What score gets which grade card
        </h2>
        <div className="nn-sheet mt-4 overflow-x-auto">
          <table className="w-full text-left text-[0.9375rem] leading-snug">
            <thead>
              <tr className="border-b border-[var(--c-border)]">
                <th scope="col" className={cell}>Inspection and score</th>
                <th scope="col" className={cell}>Window card</th>
                <th scope="col" className={cell}>Next inspection cycle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--c-border)] text-[var(--c-muted)]">
              {CYCLE.map(([score, card, next]) => (
                <tr key={score}>
                  <th scope="row" className={`${cell} font-normal text-[var(--c-ink)]`}>{score}</th>
                  <td className={cell}>{card}</td>
                  <td className={cell}>{next}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--c-muted)]">
          A first score of 14 or more means a reinspection at least 7 days later. After a reinspection score of 14 or more, either card can be posted until a hearing sets the final grade. Source:{" "}
          <a className={link} href="https://www.nyc.gov/assets/doh/downloads/pdf/rii/inspection-cycle-overview.pdf">
            NYC Health Department inspection cycle
          </a>
          .
        </p>
      </section>
      <section aria-labelledby="closed-heading" className="mt-10">
        <h2 id="closed-heading" className={h2}>
          Restaurant closed by health department: what was cited in 2026
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[var(--c-muted)]">
          513 food places had a 2026 inspection marked &quot;Establishment Closed by DOHMH&quot;. These violations were cited
          at the most places during those inspections. One place can appear in several rows.
        </p>
        <div className="nn-sheet mt-4 overflow-x-auto">
          <table className="w-full text-left text-[0.9375rem] leading-snug">
            <thead>
              <tr className="border-b border-[var(--c-border)]">
                <th scope="col" className={cell}>Violation cited</th>
                <th scope="col" className={`${cell} text-right`}>Places</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--c-border)] text-[var(--c-muted)]">
              {CLOSING.map(([what, n]) => (
                <tr key={what}>
                  <th scope="row" className={`${cell} font-normal text-[var(--c-ink)]`}>{what}</th>
                  <td className={`${cell} text-right`}>{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--c-muted)]">
          Counted by NYC Now from{" "}
          <a className={link} href="https://data.cityofnewyork.us/Health/DOHMH-New-York-City-Restaurant-Inspection-Results/43nn-pn8j">
            city inspection data
          </a>{" "}
          through December 26, 2026. For the latest closings by name, see <a className={link} href="https://nycnow.app/restaurants-closed">restaurants recently closed by the health department</a>. The table is not a list of places closed today, and the city does not say which violation
          caused each closure. NYC Now is not the City of New York.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--c-muted)]">
          Picking a place to go? <a className={link} href="https://nycnow.app/eat">Where to Eat</a> shows restaurants near
          you with their grades, and <a className={link} href="https://nycnow.app/cheapeats">Cheap Eats</a> finds low-priced
          food nearby.
        </p>
      </section>
      <section aria-labelledby="faq-heading" className="mt-14">
        <h2 id="faq-heading" className={h2}>
          Questions
        </h2>
        <div className="nn-sheet mt-4 divide-y divide-[var(--c-border)]">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-4 py-3 sm:px-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                <h3 className="text-base">{f.q}</h3>
                <span aria-hidden="true" className="text-2xl leading-none text-[var(--c-muted)] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-[var(--c-muted)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="related-heading" className="mt-10">
        <h2 id="related-heading" className={h2}>
          Related tools
        </h2>
        <ul className="mt-3 text-[0.9375rem] text-[var(--c-muted)]">
          {RELATED.map((r) => (
            <li key={r.slug}>
              <a href={`https://nycnow.app/${r.slug}`} className="inline-flex min-h-11 items-center font-semibold">
                {r.name}
              </a>
              : {r.what}
            </li>
          ))}
        </ul>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
