"use client";

import { useEffect, useState } from "react";
import { setLoadProgress } from "./progress";
import { FACETS_DATA } from "./data";
import { facetsPlan, facetsTier, releaseFacets, resetFacetsPlan } from "./handoff";
import { measureLockBox } from "./lockbox";

/** Where the particle stage can run: the data fetch starts only here (reduced motion never fetches it). */
const MEDIA = "(prefers-reduced-motion: no-preference)";
/** The phone tier and the phone lock box (facets.module.css): the tier follows this line, both ways. */
const PHONE = "(max-width: 767px)";

declare global {
  interface Window {
    /** The data fetch the stage's inline script started with the document (Facets.tsx, DATA_FETCH). */
    __fxData?: Promise<ArrayBuffer>;
  }
}

/**
 * Boots Facets on the client (MOTION_SCRIPT.md, HOME FACETS, TIERS). Picks the tier (A desktop and C phone,
 * both animated wherever WebGL2 exists; S still frames for reduced motion or no WebGL2), takes the 48 KB data
 * fetch the stage's inline script started with the document (low priority; WebKit never hands a link
 * preload of type fetch to fetch(), so a preload there downloaded the file twice), starts the worker that
 * builds the forms from it (off the main thread, so MARK is ready by the time the engine is), and loads the
 * engine after LCP (an idle callback with a 600 ms timeout): the copy paints first and Home's entry carries
 * no WebGL. The tier follows the 768 px line: a phone turned upright or a window dragged across it disposes
 * the engine and boots the other tier at the locked frame.
 * Load milestones for the loader (setLoadProgress in progress.ts keeps the max): fonts 0.4, data 0.6, MARK 1.
 */
export default function FacetsClient() {
  // bumps when the viewport crosses 768 px: the effect below tears down and boots again
  const [gen, setGen] = useState(0);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-facets-root]");
    const canvas = root?.querySelector<HTMLCanvasElement>("[data-facets-gl]");
    if (!root || !canvas) return;
    const lab = process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).has("render");
    const tier = facetsTier();
    facetsPlan();
    let live = true;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const phoneMq = window.matchMedia(PHONE);
    let flipped = false;
    const onPhoneChange = () => {
      if (!live) return;
      flipped = true;
      setGen((g) => g + 1);
    };
    phoneMq.addEventListener("change", onPhoneChange);
    // The phone lock box hangs off the measured CTA row (lockbox.ts): measured now, before the first particle
    // frame and before the loader lands its mark, again once the web fonts have reflowed the copy, and
    // whenever the copy column changes size (every tier: the still tier's mark takes the same box). From
    // 768 px up the box is pure CSS, so a desktop boot does none of it.
    let copyRo: ResizeObserver | null = null;
    if (phoneMq.matches) {
      measureLockBox(root);
      void fonts.then(() => live && measureLockBox(root));
      const col = root.querySelector<HTMLElement>("[data-lead]")?.parentElement;
      copyRo = new ResizeObserver(() => measureLockBox(root));
      if (col) copyRo.observe(col);
    }
    const setStill = (still: boolean) => {
      root.dataset.tier = still ? "still" : "live";
    };
    // the document's own fetch (first boot after a full load), else a fetch now (a client navigation, where
    // the inline script does not run, or a later boot; the file is cached immutable)
    const read = () => {
      const early = window.__fxData;
      window.__fxData = undefined;
      return (
        early ??
        fetch(FACETS_DATA.url, { priority: "low" } as RequestInit).then((r) => {
          if (!r.ok) throw new Error(`facets data ${r.status}`);
          return r.arrayBuffer();
        })
      );
    };
    const teardown = () => {
      live = false;
      phoneMq.removeEventListener("change", onPhoneChange);
      copyRo?.disconnect();
      // the next boot (or the next page) plans again; this also lets go of the cached root (a tier change
      // keeps faces that have filled)
      resetFacetsPlan(flipped);
    };

    if (tier === "S") {
      setStill(true);
      releaseFacets();
      void fonts.then(() => live && setLoadProgress(1));
      // a browser without WebGL2 does not start the fetch (DATA_FETCH); drop one that did, quietly
      window.__fxData?.catch(() => {});
      window.__fxData = undefined;
      return teardown;
    }

    setStill(false);
    void fonts.then(() => live && setLoadProgress(0.4));
    let worker: Worker | null = null;
    const inbox: MessageEvent[] = [];
    try {
      worker = new Worker(new URL("./facets.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e) => inbox.push(e);
      worker.onerror = () => {
        dispose?.();
        dispose = null;
        giveUp();
      };
    } catch {
      worker = null;
    }
    void read()
      .then((ab) => {
        if (!live || !worker) return;
        setLoadProgress(0.6);
        worker.postMessage({ type: "source", buffer: ab }, [ab]);
      })
      .catch(() => giveUp());
    // a later boot (the tier changed under a visitor already here) starts at the locked frame, as a loader
    // visit does: the mark is already written
    const loaderVisit = gen > 0 || document.documentElement.dataset.loader === "run" || document.documentElement.dataset.loader === "done";
    let dispose: ((keepContext?: boolean) => void) | null = null;
    function giveUp() {
      if (!live) return;
      worker?.terminate();
      setStill(true);
      releaseFacets();
      setLoadProgress(1);
    }
    if (!worker) {
      giveUp();
      return teardown;
    }
    const boot = () => {
      import("./engine")
        .then(({ startFacets }) => {
          if (!live || !worker) return;
          dispose = startFacets({ root, canvas, tier, worker, inbox, lab, loaderVisit, onStill: setStill });
        })
        .catch(giveUp);
    };
    let idle = 0;
    let timer = 0;
    if (lab) boot();
    else if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(boot, { timeout: 600 });
    else timer = window.setTimeout(boot, 200);
    return () => {
      teardown();
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      // a tier change hands the canvas's WebGL context to the next engine
      if (dispose) dispose(flipped);
      else worker?.terminate();
    };
  }, [gen]);

  return null;
}
