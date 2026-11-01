// render.mjs: freeze a piece at every frame and encode it, frame-exact however slow the machine.
//
//   node render.mjs <piece.html> [options]
//
// Output (pick one; MP4 is the default):
//   --mp4             stream every frame straight into ffmpeg -> out/<piece>/anim.mp4   (no frames on disk)
//   --gif             GIF via small temporary JPEG frames + a two-pass palette        -> out/<piece>/anim.gif
//   --frames          keep numbered PNG frames in out/<piece>/frames (inspected ranges only; refused when
//                     the frames would take over 2 GB or leave under 12 GB free)
//   --jpeg            with --frames: JPEG q95 frames instead (5 to 10x smaller)
// Timing and look:
//   --fps 60 --secs 6 --size 1080x1080   override window.MOTION
//   --scale 2         render at 2x for crisp text; scaled back to the canvas size when encoding
//   --scale 0.5       quick preview at half size (output trimmed to even dimensions)
//   --blur 4          motion blur: average 4 subframes over the shutter (--shutter 0.5 = 180 degrees)
//   --gpu             hardware WebGL (three.js/WebGL pieces)
//   --query gif=1     extra URL params for the piece (?gif=1: drop grain/soft gradients for GIF passes)
// Long videos:
//   --from 300 --to 599   render only this frame range: with --mp4 it writes seg_00300-00599.mp4, so a
//                         changed scene re-renders alone; join with `node encode.mjs out/<piece> --concat`
// Sound:
//   --audio score.wav     mux audio into the MP4 (two-pass loudness to -14 LUFS / -1 dBTP, 48 kHz AAC)
//
// Guardrails (lib/guard.mjs): a preflight for the job class, then one lab job at a time machine-wide.
// Heavy class: --gpu, --blur over 1, --scale over 1, or more pixels x seconds than 30 s of 1080p (a
// --from/--to segment counts only its own length). Everything else is light. The progress line shows
// seconds per frame and an ETA. --force is Gleb's alone; a forced render says FORCED in render.json.
// Loops render frames 0..N-1 only: frame N is frame 0 again.
import { join, resolve } from 'node:path';
import { writeFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { parseArgs, parseSize, launchBrowser, openPiece, seek, freshDir, ensureDir, ffmpeg, ffmpegPath, pad, defaultOutDir } from './lib/common.mjs';
import { estimateRenderGB, assertPreflight, forcedPast } from './lib/guard.mjs';
import { loudnormFilter, gifFromFrames } from './encode.mjs';
import { beater } from './watch.mjs';

const args = parseArgs();
const file = args._[0];
if (!file) {
  console.log('usage: node render.mjs <piece.html> [--mp4 | --gif | --frames [--jpeg]] [--fps 60] [--secs 6] [--size WxH] [--scale 2] [--blur 4] [--gpu] [--from a --to b] [--audio score.wav] [--query k=v] [--out dir]');
  process.exit(1);
}

const mode = args.frames ? 'frames' : args.gif ? 'gif' : 'mp4';
const outDir = ensureDir(resolve(args.out || defaultOutDir(file)));
const blur = Math.max(1, Number(args.blur || 1));
const shutter = Number(args.shutter ?? 0.5);
const scale = Number(args.scale || 1);
const force = !!args.force;
const label = `render ${file}`;

// Job class from the flags now; the piece's real size and length can still raise it once it is open.
const PX_SECS_1080P_30S = 1920 * 1080 * 30;
const heavyWhy = [];
if (args.gpu) heavyWhy.push('--gpu');
if (blur > 1) heavyWhy.push(`--blur ${blur}`);
if (scale > 1) heavyWhy.push(`--scale ${scale}`);
let cls = heavyWhy.length ? 'heavy' : 'light';

const fmtDur = (s) => (!Number.isFinite(s) ? '?' : s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s`);

const browser = await launchBrowser({ gpu: !!args.gpu, cls, label, needGB: 0.3, force });
try {
  const { page, spec, errors } = await openPiece(browser, file, {
    query: args.query, size: parseSize(args.size), fps: args.fps, secs: args.secs, scale: args.scale,
  });
  const N = Math.round(spec.duration * spec.fps);
  const from = Math.max(0, Number(args.from ?? 0));
  const to = Math.min(N - 1, Number(args.to ?? N - 1));
  const partial = args.from !== undefined || args.to !== undefined;
  const count = to - from + 1;
  // Output size: the canvas size for --scale 1 or more (supersampled frames are scaled back), the scaled
  // size for a --scale below 1 preview; both trimmed to even numbers because yuv420p needs them.
  const even = (n) => n - (n % 2);
  const outScale = Math.min(1, scale);
  const srcW = Math.round(spec.width * scale), srcH = Math.round(spec.height * scale);
  const W = even(Math.round(spec.width * outScale)), H = even(Math.round(spec.height * outScale));
  const secs = count / spec.fps;
  if (spec.width * spec.height * scale * scale * secs > PX_SECS_1080P_30S) {
    heavyWhy.push(`${secs.toFixed(1)} s at ${spec.width}x${spec.height} (more than 30 s of 1080p)`);
    if (cls === 'light') { cls = 'heavy'; assertPreflight({ cls, label, needGB: 0.3, force }); }
  }
  if (mode !== 'mp4') {
    const est = estimateRenderGB({ width: spec.width * scale, height: spec.height * scale, frames: count, blur, stream: false, format: mode === 'gif' || args.jpeg ? 'jpeg' : 'png' });
    // --frames keeps its frames; GIF frames are temporary JPEGs deleted after the palette pass.
    assertPreflight({ cls, label: `${label} (${mode})`, needGB: est, keepGB: mode === 'frames' ? est : 0, force });
  }
  console.log(`rendering ${file} -> ${mode}${partial ? ` frames ${from}-${to}` : ''}\n  ${spec.width}x${spec.height} @${spec.fps}fps, ${spec.duration}s = ${N} frames` +
    `${blur > 1 ? `, motion blur ${blur} subframes x ${shutter} shutter` : ''}${scale > 1 ? `, ${scale}x supersampled` : ''}` +
    `\n  ${cls} job${heavyWhy.length ? ` (${heavyWhy.join(', ')})` : ''}`);

  const started = Date.now();
  const tty = !!process.stdout.isTTY;
  const pulse = beater(label);   // the 10-minute ping (watch.mjs) sees frame counts, and a crash as DEAD
  let lastDecile = -1, lastPaint = 0;
  // TTY: one line rewritten about 4 times a second. Captured output (agents): one line per 10%.
  const progress = (i) => {
    const done = i - from + 1;
    const elapsed = (Date.now() - started) / 1000;
    const spf = elapsed / done;
    const line = `  frame ${done}/${count}  ${Math.floor((done / count) * 100)}%  ${spf.toFixed(2)} s/frame  ETA ${fmtDur(spf * (count - done))}`;
    pulse(`${mode} ${line.trim()}`);
    if (tty) {
      if (Date.now() - lastPaint > 250 || done === count) { process.stdout.write(`\r${line}    `); lastPaint = Date.now(); }
    } else {
      const decile = Math.floor((done / count) * 10);
      if (decile !== lastDecile) { lastDecile = decile; console.log(line); }
    }
  };
  const endProgress = () => { if (tty) process.stdout.write('\n'); };
  const took = () => { const s = (Date.now() - started) / 1000; return `${s.toFixed(1)}s, ${(s / count).toFixed(2)} s/frame`; };
  const subTimes = (i) => Array.from({ length: blur }, (_, k) => (i + (k / blur) * shutter) / spec.fps);
  const shot = (type) => page.screenshot(type === 'png' ? { type: 'png' } : { type: 'jpeg', quality: 95 });

  if (mode === 'mp4') {
    // Frames go from the browser straight into ffmpeg's stdin: only the encoded file touches the disk.
    const name = partial ? `seg_${pad(from, 5)}-${pad(to, 5)}.mp4` : 'anim.mp4';
    const out = join(outDir, name);
    const fmt = args.png ? 'png' : 'jpeg';
    const vf = [];
    if (blur > 1) vf.push(`tmix=frames=${blur}`, `select='not(mod(n+1\\,${blur}))'`, `setpts=N/(${spec.fps}*TB)`);
    if (srcW !== W || srcH !== H) vf.push(`scale=${W}:${H}:flags=lanczos`);
    const audio = args.audio && !partial ? resolve(args.audio) : null;
    const ffArgs = ['-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-c:v', fmt === 'png' ? 'png' : 'mjpeg', '-framerate', String(spec.fps * blur), '-i', '-',
      ...(audio ? ['-i', audio] : []),
      ...(vf.length ? ['-vf', vf.join(',')] : []),
      '-r', String(spec.fps), '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', String(args.crf ?? 18), '-movflags', '+faststart',
      ...(audio ? ['-af', loudnormFilter(audio), '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
      out];
    const ff = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = once(ff, 'close');
    for (let i = from; i <= to; i++) {
      for (const t of subTimes(i)) {
        await seek(page, t);
        const buf = await shot(fmt);
        if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
      }
      progress(i);
    }
    ff.stdin.end();
    const [code] = await done;
    endProgress();
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
    console.log(`  -> ${out}  (${took()})`);
  } else {
    // frames / gif: write numbered frames (GIF uses small temporary JPEGs, deleted after encoding).
    const keep = mode === 'frames';
    const fmt = keep && !args.jpeg ? 'png' : 'jpg';
    const framesDir = keep ? (partial ? ensureDir(join(outDir, 'frames')) : freshDir(join(outDir, 'frames'))) : freshDir(join(outDir, '_gifframes'));
    const subDir = blur > 1 ? freshDir(join(outDir, '_sub')) : null;
    for (let i = from; i <= to; i++) {
      const times = subTimes(i);
      for (let k = 0; k < times.length; k++) {
        await seek(page, times[k]);
        const buf = await shot(fmt === 'png' ? 'png' : 'jpeg');
        writeFileSync(subDir ? join(subDir, `${pad((i - from) * blur + k, 6)}.${fmt}`) : join(framesDir, `${pad(i)}.${fmt}`), buf);
      }
      progress(i);
    }
    endProgress();
    if (subDir) {
      ffmpeg(['-framerate', String(spec.fps * blur), '-i', join(subDir, `%06d.${fmt}`),
        '-vf', `tmix=frames=${blur},select='not(mod(n+1\\,${blur}))'`, '-fps_mode', 'passthrough',
        '-start_number', String(from), ...(fmt === 'jpg' ? ['-q:v', '2'] : []), join(framesDir, `%04d.${fmt}`)]);
      rmSync(subDir, { recursive: true, force: true });
    }
    if (mode === 'gif') {
      const gif = gifFromFrames({ framesPattern: join(framesDir, `%04d.${fmt}`), startNumber: from, fps: spec.fps, width: Number(args['gif-width'] || Math.min(800, spec.width)), out: join(outDir, 'anim.gif') });
      rmSync(framesDir, { recursive: true, force: true });
      console.log(`  -> ${gif}  (${took()})`);
    } else {
      console.log(`  ${count} frames -> ${framesDir}  (${took()})`);
    }
  }

  const renderSecs = (Date.now() - started) / 1000;
  const meta = {
    source: resolve(file), query: args.query || '', ...spec, frames: N, scale, blur, shutter, mode,
    range: partial ? [from, to] : undefined, class: cls, heavyBecause: heavyWhy.length ? heavyWhy : undefined,
    renderSeconds: Math.round(renderSecs * 10) / 10, secsPerFrame: Math.round((renderSecs / count) * 1000) / 1000,
    renderedAt: new Date().toISOString(),
  };
  if (force) meta.FORCED = `rendered with --force (Gleb only); went past: ${forcedPast.length ? forcedPast.join('; ') : 'nothing (every check passed)'}`;
  writeFileSync(join(outDir, 'render.json'), JSON.stringify(meta, null, 2));
  pulse(`finished ${mode} -> ${outDir}`, { done: true });
  if (force) console.warn(`  FORCED: ${meta.FORCED}`);
  if (errors.length) console.warn(`  page errors:\n    ${errors.join('\n    ')}`);
} finally {
  await browser.close();
}
