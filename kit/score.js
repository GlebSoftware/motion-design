/* motion-kit score v1: synthesizes a piece's soundtrack from cue data, offline, deterministically.
   The piece only declares data (window.MOTION_SCORE); lab/score.mjs injects this file, renders a
   WAV and encode.mjs muxes it under the MP4 at -14 LUFS / -1 dBTP.

   window.MOTION_SCORE = {
     bpm: 120,
     offsetFrames: 1,          // each hit lands this many frames after its picture (0 = on the frame)
     bed: {
       kick:  [0, 2, 4, 6],    // beat numbers (0 = first beat). Or 'every' / 'bars'.
       shaker: 'offbeats',     // or an array of beat numbers (8ths allowed: 0.5, 1.5, ...)
       pad:   { chords: [['D3','A3','F#4'], ['B2','F#3','D4']], level: -24 },  // one chord per bar
       level: -6               // whole-bed trim in dB
     },
     cues: [
       { t: 1.0, sound: 'click' },               // built-ins below
       { t: 2.0, sound: 'ting', note: 'A5' },
       { t: 3.0, sound: 'whoosh', length: 0.35 }, // peaks AT t (builds before it)
       { t: 5.0, sound: 'riser', length: 1.0 },   // starts at t, peaks at t + length
       { t: 4.0, file: 'sfx/door.wav', gain: -3 } // licensed sample, aligned by its measured peak
     ]
   }
   Built-ins: kick, click, tick, pop, ting, thock, whoosh, swish, riser, shaker, blip.
   Every tonal hit starts in cosine phase with a 0.5 ms attack, so its first waveform peak sits
   on the target sample (the lab measured late peaks otherwise). */
(function () {
  var NOTE = { C: -9, 'C#': -8, Db: -8, D: -7, 'D#': -6, Eb: -6, E: -5, F: -4, 'F#': -3, Gb: -3, G: -2, 'G#': -1, Ab: -1, A: 0, 'A#': 1, Bb: 1, B: 2 };
  function hz(n) {
    if (typeof n === 'number') return n;
    var m = /^([A-G][#b]?)(-?\d)$/.exec(n);
    if (!m) throw new Error('bad note ' + n);
    return 440 * Math.pow(2, (NOTE[m[1]] + (Number(m[2]) - 4) * 12) / 12);
  }
  var db = function (d) { return Math.pow(10, d / 20); };

  // Deterministic white noise buffer (seeded), so renders are identical run to run.
  function noiseBuffer(ctx, seconds, seed) {
    var len = Math.ceil(seconds * ctx.sampleRate), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    var a = seed >>> 0;
    for (var i = 0; i < len; i++) {
      a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      d[i] = (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
    }
    return buf;
  }

  // A sine/cosine partial with an exact attack: starts at its crest on `at`.
  function tone(ctx, out, at, freq, gain, decay, opts) {
    opts = opts || {};
    var osc = ctx.createOscillator();
    var real = new Float32Array([0, 1]), imag = new Float32Array([0, 0]);   // cosine phase
    osc.setPeriodicWave(ctx.createPeriodicWave(real, imag, { disableNormalization: true }));
    osc.frequency.setValueAtTime(freq, at);
    if (opts.glideTo) osc.frequency.exponentialRampToValueAtTime(opts.glideTo, at + (opts.glideTime || 0.04));
    var g = ctx.createGain();
    g.gain.setValueAtTime(0, Math.max(0, at - 0.0005));
    g.gain.linearRampToValueAtTime(gain, at);
    g.gain.setTargetAtTime(0, at, decay / 4);
    osc.connect(g); g.connect(out);
    osc.start(Math.max(0, at - 0.0005)); osc.stop(at + decay * 2.5 + 0.05);
  }

  function noiseHit(ctx, out, at, gain, opts) {
    var src = ctx.createBufferSource(); src.buffer = opts.buffer;
    var f = ctx.createBiquadFilter(); f.type = opts.type || 'bandpass'; f.Q.value = opts.q || 1;
    f.frequency.setValueAtTime(opts.from || 2000, opts.start);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, opts.end);
    var g = ctx.createGain();
    if (opts.peakAt > opts.start + 0.001) {            // swells: exponential rise into the peak
      g.gain.setValueAtTime(0.0001, opts.start);
      g.gain.exponentialRampToValueAtTime(gain, opts.peakAt);
    } else {                                            // hits: 0.8 ms attack
      g.gain.setValueAtTime(0, opts.start);
      g.gain.linearRampToValueAtTime(gain, opts.start + 0.0008);
    }
    g.gain.setTargetAtTime(0, opts.peakAt, opts.release / 4);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(opts.start, (opts.offset || 0) % (opts.buffer.duration - 1)); src.stop(opts.peakAt + opts.release * 3 + 0.05);
  }

  var INSTR = {
    kick: function (c, o, at, cue) {
      tone(c, o, at, 160, db(cue.gain || -3), 0.32, { glideTo: 48, glideTime: 0.07 });
      tone(c, o, at, 190, db((cue.gain || -3) - 10), 0.004);                          // 3 ms knock transient
    },
    click: function (c, o, at, cue, N) {
      noiseHit(c, o, at, db(cue.gain || -8), { buffer: N, start: at, peakAt: at, release: 0.012, from: 3200, q: 1.4, offset: 0.1 });
      tone(c, o, at, 1800, db((cue.gain || -8) - 6), 0.015);
    },
    tick: function (c, o, at, cue) { tone(c, o, at, hz(cue.note || 2400), db(cue.gain || -14), 0.012); },
    blip: function (c, o, at, cue) { tone(c, o, at, hz(cue.note || 'E6'), db(cue.gain || -12), 0.05); },
    pop: function (c, o, at, cue) { var f = hz(cue.note || 'D5'); tone(c, o, at, f * 1.5, db(cue.gain || -6), 0.12, { glideTo: f, glideTime: 0.04 }); },
    thock: function (c, o, at, cue) { tone(c, o, at, 200, db(cue.gain || -5), 0.09); tone(c, o, at, 70, db((cue.gain || -5) - 2), 0.14); },
    ting: function (c, o, at, cue) {
      var f = hz(cue.note || 'A5'), g = cue.gain || -9;
      [[1, 0], [2.0, -8], [3.01, -14], [4.2, -20]].forEach(function (p) { if (f * p[0] < 8000) tone(c, o, at, f * p[0], db(g + p[1]), 0.9 / p[0]); });
    },
    whoosh: function (c, o, at, cue, N) {
      var L = cue.length || 0.35;
      noiseHit(c, o, at, db(cue.gain || -10), { buffer: N, start: at - L * 0.7, peakAt: at, release: L * 0.3, from: 350, to: 3200, end: at, q: 0.9, offset: 0.7 });
    },
    swish: function (c, o, at, cue, N) {
      var L = cue.length || 0.25;
      noiseHit(c, o, at, db(cue.gain || -11), { buffer: N, start: at - L * 0.5, peakAt: at, release: L * 0.5, from: 3600, to: 500, end: at + L * 0.5, q: 0.9, offset: 1.3 });
    },
    riser: function (c, o, at, cue, N) {
      var L = cue.length || 1;
      noiseHit(c, o, at, db(cue.gain || -14), { buffer: N, start: at, peakAt: at + L, release: 0.06, from: 300, to: 5000, end: at + L, q: 1.2, offset: 2.1 });
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(hz(cue.note || 'D4'), at); osc.frequency.exponentialRampToValueAtTime(hz(cue.note || 'D4') * 2, at + L);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(db((cue.gain || -14) - 6), at + L); g.gain.setTargetAtTime(0, at + L, 0.02);
      osc.connect(g); g.connect(o); osc.start(at); osc.stop(at + L + 0.2);
    },
    shaker: function (c, o, at, cue, N) {
      noiseHit(c, o, at, db(cue.gain || -22), { buffer: N, start: at, peakAt: at + 0.008, release: 0.03, from: 7000, type: 'highpass', offset: (at * 7.3) % 3 });
    },
  };

  function pad(c, o, start, end, notes, level) {
    notes.forEach(function (n, i) {
      [-6, 6].forEach(function (cents, k) {
        var osc = c.createOscillator(); osc.type = 'sawtooth';
        osc.frequency.value = hz(n); osc.detune.value = cents;
        var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.Q.value = 0.3;
        var g = c.createGain(), lv = db(level) / (notes.length * 2);
        g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(lv, start + 0.12); g.gain.setValueAtTime(lv, end - 0.1); g.gain.linearRampToValueAtTime(0, end + 0.05);
        osc.connect(f); f.connect(g); g.connect(o); osc.start(start); osc.stop(end + 0.1);
      });
    });
  }

  function fetchSample(ctx, url) {
    return fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); });
  }
  function peakIndex(buf) {
    var best = 0, at = 0;
    for (var ch = 0; ch < buf.numberOfChannels; ch++) { var d = buf.getChannelData(ch); for (var i = 0; i < d.length; i++) { var v = Math.abs(d[i]); if (v > best) { best = v; at = i; } } }
    return at / buf.sampleRate;
  }

  function wav(buffer) {
    var ch = buffer.numberOfChannels, len = buffer.length, sr = buffer.sampleRate, bytes = 44 + len * ch * 2;
    var view = new DataView(new ArrayBuffer(bytes)), p = 0;
    var s = function (str) { for (var i = 0; i < str.length; i++) view.setUint8(p++, str.charCodeAt(i)); };
    s('RIFF'); view.setUint32(p, bytes - 8, true); p += 4; s('WAVEfmt '); view.setUint32(p, 16, true); p += 4;
    view.setUint16(p, 1, true); p += 2; view.setUint16(p, ch, true); p += 2; view.setUint32(p, sr, true); p += 4;
    view.setUint32(p, sr * ch * 2, true); p += 4; view.setUint16(p, ch * 2, true); p += 2; view.setUint16(p, 16, true); p += 2;
    s('data'); view.setUint32(p, len * ch * 2, true); p += 4;
    var data = []; for (var c = 0; c < ch; c++) data.push(buffer.getChannelData(c));
    for (var i = 0; i < len; i++) for (var k = 0; k < ch; k++) { var v = Math.max(-1, Math.min(1, data[k][i])); view.setInt16(p, v < 0 ? v * 0x8000 : v * 0x7fff, true); p += 2; }
    return view.buffer;
  }

  // Renders the score. Loops render two passes and keep the second, so tails that cross the
  // seam wrap into the start (no click, no gap). Returns { wav: ArrayBuffer, peakDb, cues }.
  function render(score, motion) {
    motion = motion || window.MOTION || {};
    var dur = motion.duration, fps = motion.fps || 60, loop = motion.loop !== false;
    var sr = score.sampleRate || 48000, offset = (score.offsetFrames == null ? 1 : score.offsetFrames) / fps;
    var passes = loop ? 2 : 1, tail = loop ? 0 : 1.5;
    var ctx = new OfflineAudioContext(2, Math.ceil((dur * passes + tail) * sr), sr);
    // No DynamicsCompressorNode: Chrome's has a fixed ~6 ms lookahead that makes every hit peak late.
    // Peaks are normalized below and loudness is set by ffmpeg loudnorm at mux time.
    var master = ctx.createGain(); master.gain.value = db(score.level || 0);
    master.connect(ctx.destination);
    var bedBus = ctx.createGain(); bedBus.gain.value = db((score.bed && score.bed.level) || -6); bedBus.connect(master);
    var N = noiseBuffer(ctx, 4, 1337);
    var beat = 60 / (score.bpm || 120), beats = Math.round(dur / beat);
    var pending = [];

    for (var pass = 0; pass < passes; pass++) {
      var base = pass * dur + offset;
      var bed = score.bed || {};
      var list = function (spec, fallback) {
        if (spec === 'every') { var a = []; for (var i = 0; i < beats; i++) a.push(i); return a; }
        if (spec === 'bars') { var b = []; for (var j = 0; j < beats; j += 4) b.push(j); return b; }
        if (spec === 'offbeats') { var o = []; for (var k = 0; k < beats; k++) o.push(k + 0.5); return o; }
        return spec || fallback || [];
      };
      list(bed.kick).forEach(function (b) { INSTR.kick(ctx, bedBus, base + b * beat, {}); });
      list(bed.shaker).forEach(function (b) { INSTR.shaker(ctx, bedBus, base + b * beat, {}, N); });
      if (bed.pad) bed.pad.chords.forEach(function (ch, i) {
        var bar = beat * 4, bars = Math.max(1, Math.round(beats / 4));
        for (var r = i; r < bars; r += bed.pad.chords.length) pad(ctx, bedBus, pass * dur + r * bar, pass * dur + (r + 1) * bar, ch, bed.pad.level || -24);
      });
      (score.cues || []).forEach(function (cue) {
        var at = base + cue.t;
        if (cue.file) pending.push({ cue: cue, at: at });
        else if (INSTR[cue.sound]) INSTR[cue.sound](ctx, master, at, cue, N);
        else throw new Error('unknown sound ' + cue.sound);
      });
    }

    var loads = pending.map(function (p) {
      return fetchSample(ctx, p.cue.file).then(function (buf) {
        var src = ctx.createBufferSource(); src.buffer = buf;
        var g = ctx.createGain(); g.gain.value = db(p.cue.gain || 0);
        src.connect(g); g.connect(master);
        var start = p.at - peakIndex(buf);                    // the sample's loudest point lands on the cue
        if (start >= 0) src.start(start); else src.start(0, -start);
      });
    });

    return Promise.all(loads).then(function () { return ctx.startRendering(); }).then(function (full) {
      var from = loop ? Math.round(dur * sr) : 0, len = loop ? Math.round(dur * sr) : full.length;
      var out = new AudioBuffer({ numberOfChannels: 2, length: len, sampleRate: sr });
      var peak = 0;
      for (var c = 0; c < 2; c++) {
        var src = full.getChannelData(c).subarray(from, from + len), dst = out.getChannelData(c);
        var mean = 0; for (var i = 0; i < len; i++) mean += src[i]; mean /= len;   // remove DC
        for (var j = 0; j < len; j++) { dst[j] = src[j] - mean; peak = Math.max(peak, Math.abs(dst[j])); }
      }
      var norm = peak > 0 ? db(-1.5) / peak : 1;                                  // peak to -1.5 dBFS
      for (var k = 0; k < 2; k++) { var d = out.getChannelData(k); for (var m = 0; m < len; m++) d[m] *= norm; }
      return { wav: wav(out), peakDb: 20 * Math.log10(peak || 1e-9), seconds: len / sr };
    });
  }

  window.MotionScore = { render: render, hz: hz };
})();
