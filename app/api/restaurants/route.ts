import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const DOHMH_URL = "https://data.cityofnewyork.us/resource/43nn-pn8j.json";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const typed = sp.get("q")?.trim();
  // Five digits in the search box is a ZIP code, not a restaurant name.
  const isZip = /^1\d{4}$/.test(typed || "");
  const q = isZip ? undefined : typed;
  const zip = isZip ? typed : sp.get("zip")?.trim();

  const clauses: string[] = ["violation_description IS NOT NULL"];
  if (q) {
    // Ignore apostrophes on both sides: phones type a curly one, and many people type none.
    const safeQ = q.replace(/['’‘`]/g, "").replace(/[%_]/g, " ").trim().toUpperCase();
    clauses.push(`replace(upper(dba), '''', '') like '%${safeQ}%'`);
  } else if (zip) {
    const safeZip = zip.replace(/[^0-9]/g, "");
    clauses.push(`zipcode='${safeZip}'`);
  } else {
    clauses.push("zipcode='11238'");
  }

  const url = `${DOHMH_URL}?$where=${encodeURIComponent(
    clauses.join(" AND ")
  )}&$order=${encodeURIComponent("inspection_date DESC")}&$limit=160`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "NYCFoodSafe/1.0" },
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `NYC DOHMH API returned HTTP ${res.status}. Try again in a moment.` },
        { status: 502 }
      );
    }

    const rows = (await res.json()) as Array<Record<string, string>>;
    const byCamis = new Map<
      string,
      {
        camis: string;
        name: string;
        address: string;
        borough: string;
        zipcode: string;
        at: [number, number] | null;
        cuisine: string;
        grade: string;
        gradeDate: string;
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
    >();

    // Whole words only, so "temperature" is not a rat. 08A is about conditions, not a sighting.
    const pestRe = /\bmice\b|\bmouse\b|\brats?\b|roach|vermin|\bflies\b|flying insects/i;

    for (const r of rows) {
      const camis = r.camis || r.dba;
      if (!camis) continue;
      const desc = r.violation_description || "";
      const isPest = r.violation_code !== "08A" && pestRe.test(desc);
      const critical = (r.critical_flag || "").toLowerCase() === "critical";
      const date = (r.inspection_date || "").slice(0, 10);

      let entry = byCamis.get(camis);
      if (!entry) {
        entry = {
          camis,
          name: r.dba || "Restaurant",
          address: [r.building, r.street].filter(Boolean).join(" "),
          borough: r.boro || "",
          zipcode: r.zipcode || "",
          at: Number(r.latitude) && Number(r.longitude) ? [Number(r.latitude), Number(r.longitude)] : null,
          cuisine: r.cuisine_description || "",
          grade: "",
          gradeDate: "",
          score: null,
          latestDate: date,
          criticalCount: 0,
          pestCount: 0,
          violations: [],
        };
        byCamis.set(camis, entry);
      }

      if (critical) entry.criticalCount += 1;
      if (isPest) entry.pestCount += 1;
      if (desc && (isPest || entry.violations.length < 5)) {
        entry.violations.push({ date, critical, isPest, description: desc });
      }
    }

    const restaurants = Array.from(byCamis.values()).slice(0, 40);

    // Grade, score and date all come from each place's latest graded inspection.
    // Asked separately because a clean inspection has no violation row.
    const ids = restaurants.map((p) => `'${p.camis.replace(/'/g, "''")}'`).join(",");
    if (ids) {
      const gradeQuery = new URLSearchParams({
        $select: "camis,grade,score,inspection_date",
        $where: `camis in (${ids}) AND grade in ('A','B','C','N','Z','P')`,
        $group: "camis,grade,score,inspection_date",
        $order: "inspection_date DESC",
        $limit: "2000",
      });
      const gradeRes = await fetch(`${DOHMH_URL}?${gradeQuery}`, {
        headers: { Accept: "application/json", "User-Agent": "NYCFoodSafe/1.0" },
        signal: controller.signal,
        next: { revalidate: 3600 },
      });
      if (!gradeRes.ok) {
        return NextResponse.json(
          { error: `NYC DOHMH API returned HTTP ${gradeRes.status}. Try again in a moment.` },
          { status: 502 }
        );
      }
      for (const g of (await gradeRes.json()) as Array<Record<string, string>>) {
        const entry = byCamis.get(g.camis);
        if (!entry || entry.grade) continue;
        entry.grade = g.grade;
        entry.gradeDate = (g.inspection_date || "").slice(0, 10);
        entry.score = g.score ? Number(g.score) : null;
      }
    }

    return NextResponse.json(
      {
        restaurants,
      },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load inspections" },
      { status: 500 }
    );
  } finally {
    clearTimeout(timer);
  }
}
