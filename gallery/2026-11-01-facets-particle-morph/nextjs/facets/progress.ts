/**
 * Load progress for a loader, 0 to 1, kept as the highest value so far. The site kept it in a zustand store; this
 * writes it where the library's survey loader reads it (gallery/2026-11-01-survey-loader-mark-sting, run.ts):
 * document.documentElement.dataset.loaderProgress.
 */
export function setLoadProgress(v: number): void {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  const next = Math.max(Number(html.dataset.loaderProgress) || 0, Math.min(1, v));
  html.dataset.loaderProgress = String(next);
}
