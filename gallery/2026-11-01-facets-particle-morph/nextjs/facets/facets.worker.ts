/**
 * The Facets worker (MOTION_SCRIPT.md, HOME FACETS). Builds every target buffer off the main thread, in the
 * brief's order (MARK first, then LAW, MAP, MATH), and posts each as a transferable buffer as soon as it is
 * built; the main thread only uploads them (STATIC_DRAW, once per form). It also builds the release targets
 * from the exhibit rects the main thread measures, so the 32,768-particle sorts never run on the main thread.
 */
import { buildForms, decodeSource, pairSource, releaseJitter, releaseTargets, type ReleaseRects } from "./pack.mjs";

type Inbound = { type: "source"; buffer: ArrayBuffer } | { type: "release"; id: number; n: number; rects: ReleaseRects };

const scope = self as unknown as {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  onmessage: ((e: MessageEvent<Inbound>) => void) | null;
};

let math: Int16Array | null = null;
let jit: Float32Array | null = null;
const pairs = new Map<number, number[]>();
const pending: { id: number; n: number; rects: ReleaseRects }[] = [];

function release(id: number, n: number, rects: ReleaseRects) {
  if (!math) {
    pending.push({ id, n, rects });
    return;
  }
  jit ??= releaseJitter();
  let pair = pairs.get(n);
  if (!pair) {
    pair = pairSource(math, n);
    pairs.set(n, pair);
  }
  const out = releaseTargets(n, rects, jit, pair);
  scope.postMessage({ type: "release", id, n, rel: out.rel, bounds: out.bounds }, [out.rel.buffer]);
}

scope.onmessage = (e) => {
  const msg = e.data;
  try {
    if (msg.type === "source") {
      const src = decodeSource(msg.buffer);
      buildForms(src, (name, payload) => {
        if (name === "math") math = payload.q.slice();
        const transfer: Transferable[] = [payload.q.buffer];
        // the shared permutation stays here: the later forms are packed with it (never transfer it)
        if ("seed" in payload) {
          transfer.push(payload.seed.buffer, payload.aux.buffer);
          const { perm: _perm, ...rest } = payload;
          void _perm;
          scope.postMessage({ type: "form", name, ...rest }, transfer);
          return;
        }
        scope.postMessage({ type: "form", name, ...payload }, transfer);
      });
      for (const p of pending.splice(0)) release(p.id, p.n, p.rects);
    } else if (msg.type === "release") {
      release(msg.id, msg.n, msg.rects);
    }
  } catch (err) {
    scope.postMessage({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
};
