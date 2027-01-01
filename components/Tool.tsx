"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { nice, niceAddress } from "@/lib/names";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import CityMap from "@/components/CityMap";
import GetHelp from "@/components/GetHelp";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import {
  ArrowUpRight,
  Bug,
  ChevronDown,
} from "lucide-react";

interface Restaurant {
  camis: string;
  name: string;
  address: string;
  borough: string;
  zipcode: string;
  at?: [number, number] | null;
  cuisine: string;
  grade: string;
  gradeDate?: string;
  score: number | null;
  latestDate: string;
  criticalCount: number;
  pestCount: number;
  violations: {
    date: string;
    critical: boolean;
    isPest: boolean;
    description: string;
  }[];
}

const ZIP_PRESETS = [
  { label: "Prospect Heights", zip: "11238" },
  { label: "Boerum / Park Slope", zip: "11217" },
  { label: "Downtown BK", zip: "11201" },
  { label: "East Village", zip: "10003" },
];

// The API sends at most this many, newest listed violations first.
const CAP = 40;

// City grade codes, in words.
function gradeLabel(grade: string) {
  if (/^[ABC]$/.test(grade)) return `Grade ${grade}`;
  if (grade === "Z" || grade === "P") return "Grade Pending";
  if (grade === "N") return "Not Yet Graded";
  return "No grade listed";
}

// The grade as one short answer.
function gradeAnswer(grade: string) {
  if (/^[ABC]$/.test(grade)) return `Grade ${grade}`;
  if (grade === "Z" || grade === "P") return "Pending";
  if (grade === "N") return "Not graded";
  return "No grade";
}

// The window card: the letter says the grade, and each kind has its own shape, so colour is never alone.
function Placard({ grade }: { grade: string }) {
  const letter = /^[ABC]$/.test(grade);
  return (
    <div aria-hidden="true" className="fs-card" data-grade={letter ? grade : "none"}>
      <b>{letter ? grade : grade === "Z" || grade === "P" ? "P" : "?"}</b>
      <span>{letter ? "Grade" : grade === "Z" || grade === "P" ? "Pending" : "No grade"}</span>
    </div>
  );
}

export default function Tool({ children }: { children?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [activeZip, setActiveZip] = useState("11238");
  // What the list on screen was asked for.
  const [asked, setAsked] = useState<{ zip?: string; name?: string }>({ zip: "11238" });
  const [filter, setFilter] = useState<"all" | "pest" | "critical" | "nonA">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [pickedCamis, setPickedCamis] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const abortRef = useRef<AbortController | null>(null);

  const loadRestaurants = useCallback(async (opts: { q?: string; zip?: string }) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setAsked(opts.q ? (/^1\d{4}$/.test(opts.q) ? { zip: opts.q } : { name: opts.q }) : { zip: opts.zip });
    try {
      const params = new URLSearchParams();
      if (opts.q) params.set("q", opts.q);
      else if (opts.zip) params.set("zip", opts.zip);
      const res = await steadyFetch(`${BASE}/api/restaurants?${params.toString()}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load inspections");
      setRestaurants(json.restaurants || []);
      setFilter("all");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setRestaurants([]); // never leave the last search's list under an error
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadRestaurants({ zip: "11238" }), 0);
    return () => clearTimeout(t);
  }, [loadRestaurants]);

  const filtered = useMemo(
    () =>
      restaurants.filter((r) => {
        if (filter === "pest") return r.pestCount > 0;
        if (filter === "critical") return r.criticalCount > 0;
        if (filter === "nonA") return r.grade !== "A";
        return true;
      }),
    [restaurants, filter]
  );
  const places = useMemo(
    () =>
      filtered.flatMap((r) =>
        r.at
          ? [{
              id: r.camis,
              p: r.at,
              n: nice(r.name),
              t: `${gradeLabel(r.grade)}, ${r.cuisine}`,
              q: `${r.name}, ${r.address}, ${r.borough}, NY ${r.zipcode}`,
              // The shared map reads these two codes as "solid in the category colour" and "open ring".
              c: r.grade === "A" ? "#4fe3ad" : "#33443d",
              k: /^[ABC]$/.test(r.grade) ? r.grade : r.grade === "Z" || r.grade === "P" ? "P" : "?",
              size: 1.4,
            }]
          : []
      ),
    [filtered]
  );
  const openOne = useCallback((id: string) => {
    setPickedCamis(id);
    setExpanded((prev) => ({ ...prev, [id]: true }));
  }, []);

  function spinRoulette() {
    const clean = restaurants.filter((r) => r.grade === "A" && r.pestCount === 0);
    if (!clean.length) return;
    const pick = clean[Math.floor(Math.random() * clean.length)];
    setFilter("all");
    setPickedCamis(pick.camis);
    setExpanded((prev) => ({ ...prev, [pick.camis]: true }));
  }

  const total = restaurants.length;
  const aCount = restaurants.filter((r) => r.grade === "A").length;
  const pests = restaurants.filter((r) => r.pestCount > 0).length;
  const where = asked.name ? `matching “${asked.name}”` : `in ZIP ${asked.zip}`;
  const one = asked.name && total === 1 ? restaurants[0] : null;
  const tabs = [
    { id: "all" as const, label: "All", n: total },
    { id: "pest" as const, label: "Pest flags", n: pests },
    { id: "critical" as const, label: "Critical", n: restaurants.filter((r) => r.criticalCount > 0).length },
    { id: "nonA" as const, label: "Not Grade A", n: total - aCount },
  ];

  return (
    <div className="min-h-screen">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <section className="nn-hero">
          <div>
            <h1>NYC restaurant grades, and what&apos;s behind them.</h1>
            <p>
              Search a NYC restaurant by name or ZIP code to see its health grade, inspection score
              and violations. A is 0 to 13 points, B is 14 to 27 and C is 28 or more.
            </p>
          </div>

          <ToolModel slug="food" />
          <div className="nn-deck">
            {loading ? (
              <ToolLcd value="Checking" note="Reading inspection records" label={asked.name ? `Places ${where}` : `ZIP code ${asked.zip}`} busy />
            ) : error ? (
              <ToolLcd value="No answer." note={error} />
            ) : total === 0 ? (
              <ToolLcd value="No match" note="No matching inspection records found." label={asked.name ? `Searched for “${asked.name}”` : `ZIP code ${asked.zip}`} />
            ) : one ? (
              <ToolLcd value={gradeAnswer(one.grade)} note={`${nice(one.name)}${one.pestCount > 0 ? ", with a pest flag" : ""}`} label={`${niceAddress(one.address)}, ${one.borough}`} share={{ slug: "food", title: nice(one.name), answer: gradeAnswer(one.grade), notes: [`${niceAddress(one.address)}, ${one.borough}.`, "From city inspection records. A grade can change at the next inspection."] }} />
            ) : (
              <ToolLcd value={`${aCount} of ${total}`} note={`${aCount === 1 ? "is" : "are"} grade A. ${pests} with a pest flag.`} label={`${total >= CAP ? "Most recently cited places" : asked.name ? "Places" : "Places listed"} ${where}`} share={{ slug: "food", title: asked.name ? `Restaurants matching “${asked.name}”` : `Restaurants in ${asked.zip}`, answer: `${aCount} of ${total} ${aCount === 1 ? "is" : "are"} grade A`, notes: [total >= CAP ? "Of the most recently cited places, not every restaurant." : "Of the places listed in city inspection records."] }} />
            )}
            <div className="nn-ctl">
              <p role="alert" className="sr-only">{error}</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = query.trim();
                  if (q) {
                    setActiveZip(/^1\d{4}$/.test(q) ? q : "");
                    loadRestaurants({ q });
                  }
                }}
                className="nn-field"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Restaurant name or ZIP code"
                  placeholder="Name or ZIP code"
                />
                <button type="submit" disabled={loading} className="nn-key">
                  Check
                </button>
              </form>

              <p className="nn-label">Or pick a ZIP code</p>
              <div className="nn-keys fs-two" role="group" aria-label="Example ZIP codes">
                {ZIP_PRESETS.map((z) => (
                  <button
                    key={z.zip}
                    type="button"
                    aria-pressed={activeZip === z.zip}
                    onClick={() => {
                      setQuery("");
                      setActiveZip(z.zip);
                      loadRestaurants({ zip: z.zip });
                    }}
                    className="nn-k"
                  >
                    <b>{z.zip}</b>
                    <span>{z.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Restaurants" aria-busy={loading}>
          {loading ? (
            <p className="nn-sheet text-[var(--c-muted)]">Loading city inspection records...</p>
          ) : total === 0 ? (
            <p className="nn-sheet text-[var(--c-muted)]">{error ?? "No matching inspection records found."}</p>
          ) : (
            <div className="space-y-5">
              <div className="nn-keys fs-tabs" role="group" aria-label="Filter the list">
                {tabs.map((t) => (
                  <button key={t.id} type="button" aria-pressed={filter === t.id} onClick={() => setFilter(t.id)} className="nn-k">
                    <b>{t.n}</b>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={spinRoulette}
                disabled={!restaurants.some((r) => r.grade === "A" && r.pestCount === 0)}
                className="nn-key min-h-13 w-full rounded-xl px-5 sm:w-auto"
              >
                Pick a Grade A spot
              </button>

              {filtered.length === 0 ? (
                <p className="nn-sheet text-[var(--c-muted)]">No matching inspection records found.</p>
              ) : (
                <>
                  <div>
                    <CityMap base="/food" label="Map of the restaurants listed below" places={places} selected={pickedCamis} onSelect={openOne} />
                    <ul className="fs-legend" aria-label="Map key">
                      <li><i data-grade="A">A</i> Grade A</li>
                      <li><i>B</i> Grade B or C, by letter</li>
                      <li><i>P</i> Pending</li>
                      <li><i>?</i> No grade</li>
                      <li>Zoom in to read the dots</li>
                    </ul>
                  </div>
                  <div className="nn-sheet divide-y divide-[var(--c-border)]">
                    {filtered.map((r) => {
                      const isOpen = !!expanded[r.camis];
                      const isPicked = pickedCamis === r.camis;
                      return (
                        <article key={r.camis} className={`fs-row ${isPicked ? "is-picked" : ""}`}>
                          <div className="fs-head flex items-start gap-4">
                            <Placard grade={r.grade} />
                            <div className="min-w-0">
                              <h2 className="dk-display fs-name">{nice(r.name)}</h2>
                              <p className="mt-1 text-[0.9375rem] leading-snug">
                                {niceAddress(r.address)}, {r.borough} {r.zipcode}
                              </p>
                              <p className="mt-0.5 text-[0.9375rem] leading-snug text-[var(--c-muted)]">{r.cuisine}</p>
                              <p className="mt-0.5 text-[0.9375rem] leading-snug text-[var(--c-muted)]">
                                {gradeLabel(r.grade)}
                                {r.score !== null ? `, score ${r.score}` : ""}
                                {r.gradeDate ? `, graded inspection ${r.gradeDate}` : ""}
                              </p>
                              {r.pestCount > 0 && (
                                <p className="mt-1.5 flex items-center gap-1.5 font-bold text-[var(--c-bad)]">
                                  <Bug aria-hidden="true" className="h-4 w-4" /> Pest Flag ({r.pestCount})
                                </p>
                              )}
                              {isPicked && r.grade === "A" && r.pestCount === 0 && <p className="mt-1.5 font-bold text-[var(--c-accent)]">Grade A pick</p>}
                            </div>
                          </div>

                          <div className="fs-acts mt-3 flex gap-2">
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => setExpanded((prev) => ({ ...prev, [r.camis]: !prev[r.camis] }))}
                              className="nn-k flex-1 sm:flex-none"
                            >
                              {r.violations.length} violation{r.violations.length === 1 ? "" : "s"} shown
                              <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                            </button>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                `${r.name} ${r.address} ${r.borough} NY`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="nn-k min-w-20"
                            >
                              Maps
                              <span className="sr-only"> for {nice(r.name)} (opens in a new tab)</span>
                            </a>
                          </div>

                          {isOpen && (
                            <ul className="fs-vio mt-4 max-w-3xl">
                              {r.violations.map((v, idx) => (
                                <li key={idx} className="border-t border-[var(--c-border)] py-3">
                                  <p className="flex flex-wrap gap-x-3 text-[0.875rem]">
                                    <span className="tabular-nums text-[var(--c-muted)]">{v.date}</span>
                                    {v.critical && <b>Critical</b>}
                                    {v.isPest && <b className="text-[var(--c-bad)]">Pest / rodent</b>}
                                  </p>
                                  <p className="mt-1 text-base leading-relaxed">{v.description}</p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        <GetHelp />

        {children}


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-4 border-t border-[var(--c-border)] pt-4 text-[0.875rem] text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=foodsafe"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--c-accent)] hover:underline"
          >
            drevic.com
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </footer>
      </main>
    </div>
  );
}
