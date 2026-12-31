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
  AlertTriangle,
  ArrowUpRight,
  Bug,
  ChevronDown,
  Dices,
  Loader2,
  Search,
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
  { label: "Prospect Heights (11238)", zip: "11238" },
  { label: "Boerum / Park Slope (11217)", zip: "11217" },
  { label: "Downtown BK (11201)", zip: "11201" },
  { label: "East Village (10003)", zip: "10003" },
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

export default function Tool({ children }: { children?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [activeZip, setActiveZip] = useState("11238");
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
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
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
              c: r.grade === "A" ? "#4fe3ad" : r.grade === "C" ? "#ff8a7d" : "#a9aeaf",
            }]
          : []
      ),
    [filtered]
  );
  const openOne = useCallback((id: string) => {
    setPickedCamis(id);
    setExpanded((prev) => ({ ...prev, [id]: true }));
  }, []);

  function placardStyle(grade: string) {
    if (grade === "A") return { bg: "var(--c-graphite)", text: "var(--c-surface)", sub: "Grade" };
    if (grade === "B") return { bg: "#8a5a00", text: "#f7f7f5", sub: "Grade" };
    if (grade === "C") return { bg: "var(--c-bad)", text: "#f7f7f5", sub: "Grade" };
    const sub = grade === "Z" || grade === "P" ? "PENDING" : grade === "N" ? "NOT YET" : "NO GRADE";
    return { bg: "var(--c-surface-2)", text: "var(--c-muted)", sub };
  }

  function spinRoulette() {
    const clean = restaurants.filter((r) => r.grade === "A" && r.pestCount === 0);
    if (!clean.length) return;
    const pick = clean[Math.floor(Math.random() * clean.length)];
    setFilter("all");
    setPickedCamis(pick.camis);
    setExpanded((prev) => ({ ...prev, [pick.camis]: true }));
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 space-y-8">
        <section className="nn-hero">
          <div className="space-y-3">
            <div className="text-[0.8125rem] font-semibold text-[var(--c-accent)]">
              NYC Restaurant Health Grades
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[var(--c-ink)] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">NYC restaurant grades,</span>
              </span>{" "}
              <span className="line-mask">
                <span className="reveal-item">and what&apos;s behind them.</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--c-muted)]">
              Search a NYC restaurant by name or ZIP code to see its health grade, inspection score
              and violations. A is 0 to 13 points, B is 14 to 27 and C is 28 or more.
            </p>
          </div>

          <ToolModel slug="food" />
          <div className="nn-deck">
            <ToolLcd label={activeZip ? `Zip code ${activeZip}` : "Your search"} value={error || (loading && !restaurants.length) ? undefined : restaurants.length} note={loading ? "Reading inspection records" : `${restaurants.length >= CAP ? "most recently cited places shown" : "places listed"}, ${restaurants.filter((r) => r.pestCount > 0).length} with a pest flag`} busy={loading} />
            <div className="nn-ctl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) {
                  setActiveZip("");
                  loadRestaurants({ q: query.trim() });
                }
              }}
              className="nn-field"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[var(--c-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Restaurant name or ZIP code"
                className="w-full bg-transparent py-2 text-sm text-[var(--c-ink)] placeholder-[var(--c-subtle)] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="shrink-0 rounded-lg nn-key px-4 py-2 text-[0.8125rem] font-semibold text-[var(--c-surface)] hover:opacity-90 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check"}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {ZIP_PRESETS.map((z) => (
                <button
                  key={z.zip}
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveZip(z.zip);
                    loadRestaurants({ zip: z.zip });
                  }}
                  className={`nn-k ${
                    activeZip === z.zip
                      ? "is-on"
                      : ""
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="nn-note flex items-center gap-2 bg-[var(--c-bad-soft)] p-4 text-sm text-[var(--c-bad)]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <section aria-live="polite" aria-busy={loading} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="nn-keys justify-self-start">
              {[
                { id: "all" as const, label: "All", n: restaurants.length },
                {
                  id: "pest" as const,
                  label: "Pest Flags",
                  n: restaurants.filter((r) => r.pestCount > 0).length,
                },
                {
                  id: "critical" as const,
                  label: "Critical",
                  n: restaurants.filter((r) => r.criticalCount > 0).length,
                },
                {
                  id: "nonA" as const,
                  label: "Not Grade A",
                  n: restaurants.filter((r) => r.grade !== "A").length,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`nn-k ${
                    filter === t.id ? "is-on" : ""
                  }`}
                >
                  {t.label}
                  {loading && !restaurants.length ? "" : ` (${t.n})`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={spinRoulette}
              disabled={!restaurants.some((r) => r.grade === "A" && r.pestCount === 0)}
              className="nn-k"
            >
              <Dices className="h-3.5 w-3.5" />
              Pick a Grade A spot
            </button>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-[var(--c-muted)]">
              Loading city inspection records...
            </div>
          ) : filtered.length === 0 ? (
            <div className="nn-sheet text-center text-sm text-[var(--c-muted)]">
              No matching inspection records found.
            </div>
          ) : (
            <>
            <CityMap base="/food" label="Map of the restaurants listed below" places={places} selected={pickedCamis} onSelect={openOne} />
            <div className="nn-sheet divide-y divide-[var(--c-border)]">
              {filtered.map((r) => {
                const placard = placardStyle(r.grade);
                const isOpen = !!expanded[r.camis];
                const isPicked = pickedCamis === r.camis;
                return (
                  <div
                    key={r.camis}
                    className={`p-5 space-y-3 transition ${isPicked ? "bg-[var(--c-ok-soft)]" : ""}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {/* NYC Window Grade Placard */}
                        <div
                          className="flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-md border border-black/15 shadow-sm"
                          style={{ background: placard.bg, color: placard.text }}
                        >
                          <span className="text-[0.4375rem] font-bold tracking-widest opacity-85">
                            {placard.sub}
                          </span>
                          <span className="text-xl font-black leading-none">
                            {/^[ABC]$/.test(r.grade) ? r.grade : "–"}
                          </span>
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="dk-display text-xl font-semibold text-[var(--c-ink)]">{nice(r.name)}</h2>
                            {isPicked && r.grade === "A" && r.pestCount === 0 && (
                              <span className="rounded nn-key px-2 py-0.5 text-[0.8125rem] font-semibold text-[var(--c-surface)]">
                                Grade A pick
                              </span>
                            )}
                            {r.pestCount > 0 && (
                              <span className="inline-flex items-center gap-1 rounded bg-[var(--c-bad-soft)] px-2 py-0.5 text-[0.8125rem] font-semibold text-[var(--c-bad)] border border-[var(--c-bad)]/30">
                                <Bug className="h-3 w-3" /> Pest Flag ({r.pestCount})
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--c-muted)] mt-0.5">
                            {niceAddress(r.address)}, {r.borough} {r.zipcode} · {r.cuisine} · {gradeLabel(r.grade)}
                            {r.gradeDate ? `, graded inspection ${r.gradeDate}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${r.name} ${r.address} ${r.borough} NY`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="nn-k"
                        >
                          Maps ↗
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded((prev) => ({ ...prev, [r.camis]: !prev[r.camis] }))
                          }
                          className="nn-k"
                        >
                          {r.score !== null && <span className="font-mono text-[var(--c-muted)]">Score {r.score} ·</span>}
                          {r.violations.length} violation{r.violations.length === 1 ? "" : "s"} shown
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="space-y-1.5 border-t border-[var(--c-surface-2)] pt-2.5">
                        {r.violations.map((v, idx) => (
                          <div key={idx} className="rounded-lg bg-[var(--c-bg)] px-3 py-2 text-xs text-[var(--c-ink)]">
                            <div className="mb-0.5 flex items-center gap-2 font-mono text-[0.625rem]">
                              <span className="text-[var(--c-muted)]">{v.date}</span>
                              {v.critical && <span className="font-bold text-[var(--c-warn)]">CRITICAL</span>}
                              {v.isPest && <span className="font-bold text-[var(--c-bad)]">PEST / RODENT</span>}
                            </div>
                            {v.description}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            </>
          )}
        </section>

        <GetHelp />

        {children}


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c-border)] pt-6 text-xs text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=foodsafe"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--c-accent)] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
