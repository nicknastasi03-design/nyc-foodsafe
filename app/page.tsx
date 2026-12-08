"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bath,
  Bug,
  Loader2,
  MapPin,
  Search,
  TrainFront,
  Utensils,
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
  { label: "Park Slope / Boerum (11217)", zip: "11217" },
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

  const loadRestaurants = useCallback(async (opts: { q?: string; zip?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (opts.q) params.set("q", opts.q);
      else if (opts.zip) params.set("zip", opts.zip);
      const res = await fetch(`/api/restaurants?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load inspections");
      setRestaurants(json.restaurants || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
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
    if (grade === "A") return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
    if (grade === "B") return "bg-amber-500/15 text-amber-300 border-amber-500/40";
    if (grade === "C") return "bg-rose-500/15 text-rose-300 border-rose-500/40";
    return "bg-slate-800 text-slate-300 border-slate-700";
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* NYC Toolkit Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
              <Utensils className="h-4 w-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-white">NYC FoodSafe</span>
              <span className="ml-1.5 rounded bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                food.nycsubway.app
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 text-xs">
            <a
              href="https://nycsubway.app"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <TrainFront className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">Subway</span>
            </a>
            <a
              href="https://pitstop.nycsubway.app"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <Bath className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline">Pitstop</span>
            </a>
            <a
              href="https://www.checkmyblock.me"
              className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-slate-600"
            >
              <MapPin className="h-3.5 w-3.5 text-rose-400" />
              <span className="hidden sm:inline">CheckMyBlock</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-20 pt-8 space-y-6">
        <section className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Look behind the <span className="text-emerald-400">&ldquo;A&rdquo; grade</span> before you order.
          </h1>
          <p className="text-sm text-slate-400">
            Search any NYC restaurant, café, or bodega to see real DOHMH inspection scores, critical
            violations, and pest/rodent citations.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) {
                setActiveZip("");
                loadRestaurants({ q: query.trim() });
              }
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search restaurant name (e.g. Chavela, Olmsted, Joe's Pizza)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Check Place"}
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
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  activeZip === z.zip
                    ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                    : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600"
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <section className="space-y-4">
          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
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
                className={`rounded-lg px-3 py-1 font-medium transition ${
                  filter === t.id ? "bg-slate-800 text-white" : "text-slate-400"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Querying NYC DOHMH Health Inspections...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-400">
              No matching inspection records found. Try another restaurant name or zip code.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((r) => (
                <div
                  key={r.camis}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-white">{r.name}</h2>
                        {r.pestCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-300 border border-rose-500/40">
                            <Bug className="h-3 w-3" /> Pest Flag ({r.pestCount})
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {r.address}, {r.borough} {r.zipcode} • {r.cuisine}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {r.score !== null && (
                        <span className="text-xs text-slate-400">Score: {r.score}</span>
                      )}
                      <span
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${gradeColor(
                          r.grade
                        )}`}
                      >
                        Grade {r.grade}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
                    {r.violations.map((v, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-slate-950/70 px-3 py-2 text-xs text-slate-300"
                      >
                        <div className="mb-0.5 flex items-center gap-2 text-[10px]">
                          <span className="text-slate-500">{v.date}</span>
                          {v.critical && (
                            <span className="font-semibold text-amber-300">CRITICAL</span>
                          )}
                          {v.isPest && (
                            <span className="font-semibold text-rose-400">PEST / RODENT</span>
                          )}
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
