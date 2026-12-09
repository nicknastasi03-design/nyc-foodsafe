"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bug,
  Loader2,
  MapPin,
  Search,
  TrainFront,
} from "lucide-react";

interface Restaurant {
  camis: string;
  name: string;
  address: string;
  borough: string;
  zipcode: string;
  cuisine: string;
  grade: string;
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

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeZip, setActiveZip] = useState("11238");
  const [filter, setFilter] = useState<"all" | "pest" | "critical" | "nonA">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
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
      const res = await fetch(`/api/restaurants?${params.toString()}`, {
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
    loadRestaurants({ zip: "11238" });
  }, [loadRestaurants]);

  const filtered = restaurants.filter((r) => {
    if (filter === "pest") return r.pestCount > 0;
    if (filter === "critical") return r.criticalCount > 0;
    if (filter === "nonA") return r.grade !== "A";
    return true;
  });

  function gradeColor(grade: string) {
    if (grade === "A") return "bg-emerald-50 text-[#15803d] border-emerald-300";
    if (grade === "B") return "bg-amber-50 text-amber-800 border-amber-300";
    if (grade === "C") return "bg-rose-50 text-rose-800 border-rose-300";
    return "bg-[#ede9e0] text-[#58635f] border-[#d4d8d3]";
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[#d4d8d3] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-2">
            <span className="dk-display text-xl font-bold text-[#17201d]">NYC FoodSafe</span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#15803d]">
              food.nycsubway.app
            </span>
          </div>

          <nav className="flex items-center gap-3 text-xs font-medium text-[#58635f]">
            <a href="https://nycsubway.app" className="inline-flex items-center gap-1 hover:underline">
              <TrainFront className="h-3.5 w-3.5 text-[#15803d]" />
              Subway
            </a>
            <a href="https://pitstop.nycsubway.app" className="hidden sm:inline hover:underline">
              Pitstop
            </a>
            <a
              href="https://www.checkmyblock.me"
              className="inline-flex items-center gap-1 font-semibold text-[#17201d] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5 text-[#15803d]" />
              CheckMyBlock
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 space-y-8">
        <section className="grid gap-8 border-b border-[#d4d8d3] pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#15803d]">
              NYC DOHMH Inspection Ledger
            </div>
            <h1 className="dk-display text-4xl font-semibold text-[#17201d] sm:text-5xl">
              Look behind the &ldquo;A&rdquo; grade before you order.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#58635f]">
              Search any NYC restaurant, café, or bodega to see real DOHMH inspection scores,
              critical citations, and pest flags.
            </p>
          </div>

          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) {
                  setActiveZip("");
                  loadRestaurants({ q: query.trim() });
                }
              }}
              className="flex items-center gap-2 rounded-xl border border-[#d4d8d3] bg-white p-1.5 shadow-sm"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[#58635f]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search restaurant name (e.g. Chavela, Olmsted)..."
                className="w-full bg-transparent py-2 text-sm text-[#17201d] placeholder-[#78827e] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="shrink-0 rounded-lg bg-[#15803d] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-60"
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
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    activeZip === z.zip
                      ? "border-[#15803d] bg-[#ede9e0] text-[#17201d]"
                      : "border-[#d4d8d3] bg-white text-[#58635f] hover:bg-[#ede9e0]"
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <section aria-live="polite" aria-busy={loading} className="space-y-4">
          <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[#d4d8d3] bg-white p-1 text-xs">
            {[
              { id: "all" as const, label: `All (${restaurants.length})` },
              {
                id: "pest" as const,
                label: `Pest Flags (${restaurants.filter((r) => r.pestCount > 0).length})`,
              },
              {
                id: "critical" as const,
                label: `Critical (${restaurants.filter((r) => r.criticalCount > 0).length})`,
              },
              {
                id: "nonA" as const,
                label: `Not Grade A (${restaurants.filter((r) => r.grade !== "A").length})`,
              },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`rounded-md px-3 py-1 font-semibold ${
                  filter === t.id ? "bg-[#17201d] text-white" : "text-[#58635f]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-[#58635f]">
              Querying NYC DOHMH Health Inspections...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-[#d4d8d3] bg-white p-6 text-center text-sm text-[#58635f]">
              No matching inspection records found.
            </div>
          ) : (
            <div className="rounded-xl border border-[#d4d8d3] bg-white divide-y divide-[#d4d8d3] overflow-hidden">
              {filtered.map((r) => (
                <div key={r.camis} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="dk-display text-xl font-semibold text-[#17201d]">{r.name}</h2>
                        {r.pestCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-rose-700 border border-rose-200">
                            <Bug className="h-3 w-3" /> Pest Flag ({r.pestCount})
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#58635f] mt-0.5">
                        {r.address}, {r.borough} {r.zipcode} · {r.cuisine}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {r.score !== null && (
                        <span className="font-mono text-xs text-[#58635f]">Score: {r.score}</span>
                      )}
                      <span className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${gradeColor(r.grade)}`}>
                        Grade {r.grade}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-[#ede9e0] pt-2.5">
                    {r.violations.map((v, idx) => (
                      <div key={idx} className="rounded-lg bg-[#f7f5f0] px-3 py-2 text-xs text-[#17201d]">
                        <div className="mb-0.5 flex items-center gap-2 font-mono text-[10px]">
                          <span className="text-[#58635f]">{v.date}</span>
                          {v.critical && <span className="font-bold text-amber-700">CRITICAL</span>}
                          {v.isPest && <span className="font-bold text-rose-700">PEST / RODENT</span>}
                        </div>
                        {v.description}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
