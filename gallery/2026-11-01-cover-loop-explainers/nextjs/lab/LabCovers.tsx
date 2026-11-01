"use client";

import { useEffect } from "react";
import Cover, { COVERS, freezeCovers, type CoverKind } from "../covers";

/** Contact-sheet loop times: 8 evenly spaced over the 6 s loop. */
const SHEET_TIMES = [0, 0.75, 1.5, 2.25, 3, 3.75, 4.5, 5.25];

/**
 * Lab view for the covers. Mount it on a no-index route and pass the search params in:
 *   ?view=sheet            every cover at 8 loop times (0 to 5.25 s); &c=ledger for one cover
 *   ?view=cover&c=terrain&t=2.6   one cover at 1200 px, frozen at t
 *   ?t=2.5                 freezes every cover on that loop time (freezeCovers)
 * The sheet server-renders 48 covers in about half a second on the source site; screenshot it for review.
 */
export default function LabCovers({ view, cover, t }: { view: string; cover: string; t: number | null }) {
  useEffect(() => {
    freezeCovers(t);
    return () => freezeCovers(null);
  }, [t]);

  if (view === "sheet") {
    const kinds = (Object.keys(COVERS) as CoverKind[]).filter((k) => cover === "all" || !(cover in COVERS) || k === cover);
    return (
      <main style={{ maxWidth: 1440, margin: "0 auto", padding: "96px 40px" }}>
        {kinds.map((k) => (
          <section key={k} style={{ marginTop: 40 }} aria-label={`${k} cover frames`}>
            <h2 style={{ font: "500 12px/1 var(--font-mono, monospace)", letterSpacing: "0.12em", textTransform: "uppercase" }}>{k}</h2>
            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12 }}>
              {SHEET_TIMES.map((at) => (
                <figure key={at} style={{ margin: 0 }}>
                  <Cover kind={k} at={at} />
                  <figcaption style={{ marginTop: 4, font: "500 11px/1 var(--font-mono, monospace)" }}>t {at.toFixed(2)} s</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </main>
    );
  }

  const k = (cover in COVERS ? cover : "terrain") as CoverKind;
  return (
    <main style={{ maxWidth: 1280, margin: "0 auto", padding: "96px 20px" }}>
      <Cover kind={k} at={t ?? undefined} />
    </main>
  );
}
