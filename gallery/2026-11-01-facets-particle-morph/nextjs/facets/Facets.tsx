import type { ReactNode } from "react";
import { FACETS_DATA, FACETS_FIGURES as F } from "./data";
import FacetsClient from "./FacetsClient";
import s from "./facets.module.css";

/** The copy Facets renders. The site read it from its content file; here it is a prop with sample defaults. */
export type FacetsCopy = {
  captions: { n: string; label: string; line: string }[];
  /** Alt text for the still tier's three frames. */
  plates: string[];
  /** The canvas's text alternative. */
  alt: string;
};
export const SAMPLE_COPY: FacetsCopy = {
  captions: [
    { n: "01", label: "Form", line: "A colonnade drawn as an engraving: dense points on the lit flanks, a few in the shadow." },
    { n: "02", label: "Map", line: "A map outline with two sets of points, one in blue and one in orange." },
    { n: "03", label: "Field", line: "A value surface, colored by value, with a step at its midpoint." },
  ],
  plates: ["A colonnade drawn in points.", "A map outline drawn in points.", "A value surface drawn in points."],
  alt: "A sculpture of points re-forms as the page scrolls: a monogram, a colonnade, a map and a value surface.",
};

/**
 * Facets, the Home hero (MOTION_SCRIPT.md, HOME FACETS; qa/facets-proto/BRIEF.md, approved by Gleb on
 * 2026-10-26). One sculpture of points written as the GA monogram re-forms as the page scrolls into
 * three forms (a colonnade, a map of points, a value surface), then pours into the exhibits index below.
 * The hero copy comes in as `hero` (the site rendered its HeroCopy component there).
 *
 * Server HTML: the theater ground with the construction poster at the lock position (the first frame, so
 * the stage is never blank), the hero copy (the H1 paints from here), the three captions, the MATH figure
 * tags, and the canvas's text alternative. FacetsClient picks the tier and loads the particle engine after
 * LCP. The still tier (reduced motion from CSS at first paint, or no WebGL2) has no pin: a still of the
 * particle mark in the lock box, then the three sides as full-width frames laid out like the live holds.
 * id="stage" keeps the loader's contract: on a loader visit it waits for this stage's load progress.
 */

/** The GA mark, viewBox 0 0 100 100, R 44 (BRIEF 4.1): the G and its bar, then the A. */
const MARK_G = "M88.105 28 L50 6 L11.895 28 L11.895 72 L50 94 L88.105 72 L88.105 50 L24.596 50";
const MARK_A = "M11.895 72 L50 6 L88.105 72";

const TAGS: [string, string][] = [
  ["spot50", `Spot ${F.sMin}`],
  ["strike", `Strike ${F.strike}`],
  ["spot150", `${F.sMax}`],
  ["today", "Today"],
  ["announce", `Announcement, day ${F.eventDay}`],
  ["expiry", `Expiry, day ${F.expiryDay}`],
  ["boundary", "Exercise boundary"],
];

const PLATES = ["law", "systems", "math"] as const;
/**
 * The still tier's images, rendered by the engine (qa/facets/plates.mjs, lab mode): the particle mark at the
 * lock as its lock box (desktop 1536 x 864, phone 600 x 844, both at 1.5x), and each side at its hold as a
 * transparent frame with the form at its center (desktop 1536 x 864, phone 600 x 844, at 1.5x).
 */
const STILL = {
  mark: { desktop: [687, 687], phone: [447, 447] },
  frame: { desktop: [2304, 1296], phone: [900, 1266] },
} as const;
const PHONE_MEDIA = "(max-width: 767px)";

/**
 * The particle data, fetched with the document by an inline script ahead of the copy (low priority) and handed
 * to FacetsClient as window.__fxData. A link preload of type fetch is never matched by WebKit's fetch()
 * (iPhone Safari, and Chrome on iPhone, which is WebKit): every visit there downloaded the file twice, and the
 * copy it used started only at hydration. Only where the stage can run: full motion and WebGL2. A client
 * navigation does not run it, and FacetsClient fetches then.
 */
const DATA_FETCH = `if(matchMedia("(prefers-reduced-motion: no-preference)").matches&&typeof WebGL2RenderingContext!=="undefined"){var p=fetch(${JSON.stringify(FACETS_DATA.url)},{priority:"low"}).then(function(r){return r.ok?r.arrayBuffer():Promise.reject(new Error(String(r.status)))});p.catch(function(){});window.__fxData=p}`;

/** Development only: the lab's render contract holds the stills until the engine is ready (engine.ts). */
const LAB_GATE = `if(/[?&]render=1/.test(location.search))window.__ready=false`;

/** Without JavaScript nothing would ever draw: lay out the still tier. */
const NOSCRIPT = `.${s.facets}{height:100vh!important}.${s.gl},.${s.captions},.${s.tags},.${s.poster}{display:none!important}.${s.still}{display:block!important}.${s.plates}{display:block!important}`;

export default function Facets({ copy = SAMPLE_COPY, hero = null }: { copy?: FacetsCopy; hero?: ReactNode }) {
  return (
    <>
      <section id="stage" data-facets-root="" data-tier="pending" data-bar-zone="theater" aria-label="Introduction" className={`theater ${s.facets}`}>
        <script dangerouslySetInnerHTML={{ __html: DATA_FETCH }} />
        <div className={s.bg} data-facets-bg="" aria-hidden="true">
          <svg className={s.poster} data-facets-poster="" viewBox="0 0 100 100" focusable="false">
            <g className={s.construction}>
              <circle cx="50" cy="50" r="44" vectorEffect="non-scaling-stroke" />
              <path d="M50 6 L11.895 28 L11.895 72 L50 94 L88.105 72 L88.105 28 Z" vectorEffect="non-scaling-stroke" />
              <path d={MARK_A} vectorEffect="non-scaling-stroke" />
            </g>
            <g className={s.mark}>
              <path d={MARK_G} />
              <path d={MARK_A} />
            </g>
          </svg>
          {/* Still tier only (display none otherwise, so the lazy image never loads): the particle mark at rest. */}
          <picture className={s.still}>
            <source media={PHONE_MEDIA} srcSet="/facets/plates/mark-phone.webp" width={STILL.mark.phone[0]} height={STILL.mark.phone[1]} />
            <img src="/facets/plates/mark.webp" width={STILL.mark.desktop[0]} height={STILL.mark.desktop[1]} loading="lazy" decoding="async" alt="" />
          </picture>
        </div>
        <canvas className={s.gl} data-facets-gl="" aria-hidden="true" />
        <div className={s.fg}>
          {hero}
          <div className={s.captions} aria-live="polite">
            {copy.captions.map((c, i) => (
              <div key={c.label} className={s.caption} data-facets-cap={i}>
                <div className={s.mask} data-facets-mask="">
                  <p className={s.capLabel}>{`${c.n}  ${c.label}`}</p>
                </div>
                <div className={s.mask} data-facets-mask="">
                  <p className={s.capLine}>{c.line}</p>
                </div>
              </div>
            ))}
          </div>
          <div className={s.tags} aria-hidden="true">
            {TAGS.map(([key, text]) => (
              <span key={key} className={s.tag} data-facets-tag={key}>
                {text}
              </span>
            ))}
          </div>
          <p className="sr-only">{copy.alt}</p>
        </div>
        <FacetsClient />
        {process.env.NODE_ENV !== "production" ? <script dangerouslySetInnerHTML={{ __html: LAB_GATE }} /> : null}
      </section>
      {/* Still tier only (display none otherwise, so the lazy frames never load): the three sides, each a held
          stage with its caption in the live slot (facets.module.css, Still tier). */}
      <section className={`theater ${s.plates}`} aria-label="Three sides">
        {PLATES.map((k, i) => {
          const c = copy.captions[i]!;
          return (
            <figure key={k} className={s.frame}>
              <picture>
                <source media={PHONE_MEDIA} srcSet={`/facets/plates/${k}-phone.webp`} width={STILL.frame.phone[0]} height={STILL.frame.phone[1]} />
                <img src={`/facets/plates/${k}.webp`} width={STILL.frame.desktop[0]} height={STILL.frame.desktop[1]} loading="lazy" decoding="async" alt={copy.plates[i]} />
              </picture>
              <figcaption className={s.frameCap}>
                <p className={s.capLabel}>{`${c.n}  ${c.label}`}</p>
                <p className={s.capLine}>{c.line}</p>
              </figcaption>
            </figure>
          );
        })}
      </section>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: NOSCRIPT }} />
      </noscript>
    </>
  );
}
