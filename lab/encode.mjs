// encode.mjs: finish deliverables in a render folder (out/<piece>/).
//
//   node encode.mjs <out/piece> --concat                  join seg_*.mp4 scene segments -> anim.mp4 (lossless copy)
//   node encode.mjs <out/piece> --audio score.wav         mux audio into anim.mp4 (two-pass -14 LUFS / -1 dBTP, 48 kHz)
//   node encode.mjs <out/piece> --mp4 | --gif | --webm    encode from a frames/ folder (render.mjs --frames)
//   node encode.mjs <out/piece> --loopcheck               anim.mp4 played 3x back to back, to eyeball the seam
//   GIF options: --gif-width 800 --gif-fps 25 --gif-denoise
//
// MP4: H.264 High, yuv420p, faststart (X/LinkedIn/Slack/Instagram safe).
// GIF: two-pass palette (palettegen to a file, then paletteuse) so frames never sit in RAM all at once;
//      25 fps is exact in GIF's 1/100 s delays; > 15 MB gets a warning (X's limit).
import { join, resolve } from 'node:path';
import { readFileSync, existsSync, statSync, readdirSync, writeFileSync, renameSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { parseArgs, ffmpeg, ffmpegPath } from './lib/common.mjs';

// Two-pass EBU R128: measure, then apply a linear gain to hit the target exactly.
// (Single-pass loudnorm undershoots on short clips and resamples to 192 kHz internally.)
export function loudnormFilter(wav, I = -14, TP = -1, LRA = 11) {
  const r = spawnSync(ffmpegPath, ['-hide_banner', '-i', wav, '-af', `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
  const m = (r.stderr || '').match(/\{[\s\S]*?\}/g);
  const j = m ? JSON.parse(m[m.length - 1]) : null;
  if (!j) return `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}`;
  return `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
}

export function measureLoudness(file) {
  const r = spawnSync(ffmpegPath, ['-hide_banner', '-i', file, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  const I = Number((r.stderr.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop()?.match(/-?[\d.]+/)[0]);
  const TP = Number((r.stderr.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop()?.match(/-?[\d.]+/)[0]);
  console.log(`  audio: ${I} LUFS integrated, true peak ${TP} dBFS (target -14 / -1)`);
  if (I < -15) console.warn('  The mix is too peaky to reach -14 LUFS under -1 dBTP: raise the bed (MOTION_SCORE.bed.level) or trim the loudest hits, then re-score. -15 to -16 LUFS is still fine for web.');
  return { I, TP };
}

// GIF from numbered frames with a two-pass palette (RAM-light).
export function gifFromFrames({ framesPattern, startNumber = 0, fps, width = 800, gifFps, denoise = false, out }) {
  const pal = out.replace(/\.gif$/i, '.palette.png');
  const pre = `${gifFps ? `fps=${gifFps},` : ''}${denoise ? 'hqdn3d=6:6:10:10,' : ''}scale=${width}:-1:flags=lanczos`;
  const input = ['-framerate', String(fps), '-start_number', String(startNumber), '-i', framesPattern];
  ffmpeg([...input, '-vf', `${pre},palettegen=stats_mode=diff`, pal]);
  ffmpeg([...input, '-i', pal, '-lavfi', `${pre}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, '-loop', '0', out]);
  rmSync(pal, { force: true });
  const mb = statSync(out).size / 1048576;
  console.log(`  GIF ${mb.toFixed(1)} MB`);
  if (mb > 15) console.warn(`  GIF is ${mb.toFixed(1)} MB (X allows 15 MB). Per-frame grain and soft gradients make GIFs huge:\n` +
    `    render a GIF pass without them (render.mjs ... --gif --query gif=1 --fps 25), --gif-width 640,\n` +
    `    --gif-denoise smooths grain (~2x smaller); shorter loops and fewer colors help too.`);
  return out;
}

export async function encode(outDir, opts = {}) {
  outDir = resolve(outDir);
  const made = [];
  const meta = existsSync(join(outDir, 'render.json')) ? JSON.parse(readFileSync(join(outDir, 'render.json'), 'utf8')) : {};
  const framesDir = join(outDir, 'frames');
  const hasFrames = existsSync(framesDir) && readdirSync(framesDir).length > 0;
  const ext = hasFrames ? (readdirSync(framesDir).find((f) => f.endsWith('.png')) ? 'png' : 'jpg') : 'png';
  const frames = join(framesDir, `%04d.${ext}`);
  const mp4 = join(outDir, 'anim.mp4');

  if (opts.concat) {
    const segs = readdirSync(outDir).filter((f) => /^seg_\d+-\d+\.mp4$/.test(f)).sort();
    if (!segs.length) throw new Error('no seg_*.mp4 files to join (render with --from/--to first)');
    const list = join(outDir, 'concat.txt');
    writeFileSync(list, segs.map((s) => `file '${join(outDir, s).replace(/\\/g, '/')}'`).join('\n'));
    ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', mp4]);
    rmSync(list, { force: true });
    console.log(`  joined ${segs.length} segments`);
    made.push(mp4);
  }

  if (opts.mp4 && hasFrames) {
    const W = meta.width - (meta.width % 2), H = meta.height - (meta.height % 2);
    ffmpeg(['-framerate', String(meta.fps), '-i', frames, '-vf', `scale=${W}:${H}:flags=lanczos`, '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', String(opts.crf ?? 18), '-movflags', '+faststart', mp4]);
    made.push(mp4);
  }

  if (opts.audio) {
    if (!existsSync(mp4)) throw new Error('no anim.mp4 to put audio under (render or --concat first)');
    const wav = resolve(opts.audio), tmp = join(outDir, 'anim.audio.mp4');
    ffmpeg(['-i', mp4, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', loudnormFilter(wav), '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp]);
    renameSync(tmp, mp4);
    measureLoudness(mp4);
    made.push(mp4);
  }

  if (opts.webm && hasFrames) {
    const webm = join(outDir, 'anim.webm');
    ffmpeg(['-framerate', String(meta.fps), '-i', frames, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-pix_fmt', 'yuv420p', webm]);
    made.push(webm);
  }

  if (opts.gif) {
    if (!hasFrames) throw new Error('no frames/ folder: use `render.mjs piece.html --gif` (it renders and encodes in one go)');
    made.push(gifFromFrames({ framesPattern: frames, fps: meta.fps, width: Number(opts.gifWidth ?? Math.min(800, meta.width)), gifFps: opts.gifFps, denoise: !!opts.gifDenoise, out: join(outDir, 'anim.gif') }));
  }

  if (opts.loopcheck) {
    if (!existsSync(mp4)) throw new Error('no anim.mp4 for the loop check');
    const check = join(outDir, 'loop_check.mp4');
    ffmpeg(['-stream_loop', '2', '-i', mp4, '-c', 'copy', check]);
    made.push(check);
  }

  for (const f of new Set(made)) console.log(`  -> ${f}`);
  return made;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = parseArgs();
  const dir = a._[0];
  if (!dir || !existsSync(resolve(dir))) {
    console.log('usage: node encode.mjs <out/piece> [--concat] [--audio score.wav] [--mp4] [--gif] [--webm] [--loopcheck] [--gif-width 800] [--gif-fps 25] [--gif-denoise]');
    process.exit(1);
  }
  await encode(dir, {
    concat: a.concat, mp4: a.mp4, gif: a.gif, webm: a.webm, loopcheck: a.loopcheck, audio: a.audio,
    gifWidth: a['gif-width'], gifFps: a['gif-fps'], gifDenoise: a['gif-denoise'], crf: a.crf,
  });
}
