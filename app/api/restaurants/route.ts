import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const DOHMH_URL = "https://data.cityofnewyork.us/resource/43nn-pn8j.json";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sp.get("q")?.trim();
  const zip = sp.get("zip")?.trim();

  const clauses: string[] = ["violation_description IS NOT NULL"];
  if (q) {
    const safeQ = q.replace(/'/g, "''").toUpperCase();
    clauses.push(`upper(dba) like '%${safeQ}%'`);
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

    const pestRe = /mice|mouse|rat|roach|vermin|filth flies|insect/i;

    for (const r of rows) {
      const camis = r.camis || r.dba;
      if (!camis) continue;
      const desc = r.violation_description || "";
      const isPest = pestRe.test(desc);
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
          grade: r.grade || "Pending",
          score: r.score ? Number(r.score) : null,
          latestDate: date,
          criticalCount: 0,
          pestCount: 0,
          violations: [],
        };
        byCamis.set(camis, entry);
      }

      if (!entry.grade || entry.grade === "Pending") {
        if (r.grade) entry.grade = r.grade;
      }
      if (entry.score === null && r.score) {
        entry.score = Number(r.score);
      }
      if (critical) entry.criticalCount += 1;
      if (isPest) entry.pestCount += 1;
      if (entry.violations.length < 5 && desc) {
        entry.violations.push({ date, critical, isPest, description: desc });
      }
    }

    return NextResponse.json(
      {
        restaurants: Array.from(byCamis.values()).slice(0, 40),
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
