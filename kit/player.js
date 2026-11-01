/* motion-kit player v1: lives between the motion-kit:player marker comments, right before
   </body>; lab/inline-kit.mjs keeps every piece's copy in sync with this file. It owns the only clock in the page, so the piece itself stays a pure
   function of t.

   Modes (URL):
     piece.html            preview: plays on a loop, scaled to fit, HUD at the bottom
     piece.html?t=2.5      frozen at exactly 2.5 s (what reviewers and screenshots use)
     piece.html?render=1   idle: the lab renderer drives renderAt(t) itself
     &hud=0 / &hud=1       hide or force the HUD

   HUD keys: Space play/pause · ←/→ 1 frame · Shift+←/→ 10 frames · Home start · End last frame
             [ ] speed · G thirds/safe-area guides · H hide HUD · C copy "frame N (t s)"

   The piece declares:  window.MOTION = { width, height, fps, duration, loop }
   and defines:         window.renderAt = (t) => { ...draw exactly time t... }
   (or only uses CSS/WAAPI animations: the player seeks document.getAnimations()).
   Set window.__ready = false while loading assets and true when ready. */
(function () {
  var M = Object.assign({ width: 1080, height: 1080, fps: 30, duration: 6, loop: true }, window.MOTION || {});
  window.MOTION = M;
  var q = new URLSearchParams(location.search);
  var render = q.has('render'), frozen = q.has('t') && !render;
  var showHud = q.has('hud') ? q.get('hud') !== '0' : !render && !frozen;
  var stage = document.getElementById('stage');
  var N = Math.round(M.duration * M.fps);
  var t = frozen ? parseFloat(q.get('t')) || 0 : 0, playing = !render && !frozen, speed = 1, last = 0;

  function draw(time) {
    var tt = M.loop ? ((time % M.duration) + M.duration) % M.duration : Math.min(time, M.duration);
    var drawFn = typeof window.renderAt === 'function' ? window.renderAt : window.seek;
    if (typeof drawFn === 'function') drawFn(tt);
    if (!M.skipDocumentAnimations) document.getAnimations().forEach(function (a) { a.pause(); a.currentTime = tt * 1000; });
    if (hud) paintHud(tt);
  }

  function fit() {
    if (!stage) return;
    stage.style.width = M.width + 'px'; stage.style.height = M.height + 'px';
    if (render || (frozen && !q.has('fit'))) { stage.style.transform = ''; return; }
    var room = window.innerHeight - (hud ? 56 : 0);
    var s = Math.min(window.innerWidth / M.width, room / M.height);
    stage.style.transformOrigin = '0 0';
    stage.style.transform = 'translate(' + (window.innerWidth - M.width * s) / 2 + 'px,' + (room - M.height * s) / 2 + 'px) scale(' + s + ')';
  }

  var hud = null, label, bar, guides;
  function buildHud() {
    hud = document.createElement('div');
    hud.setAttribute('data-motion-hud', '');
    hud.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:56px;display:flex;align-items:center;gap:12px;padding:0 16px;background:#111c;backdrop-filter:blur(8px);color:#eee;font:500 12px/1 ui-monospace,Consolas,monospace;z-index:2147483647;user-select:none';
    hud.innerHTML = '<button data-k="play" style="all:unset;cursor:pointer;width:28px;text-align:center;font-size:15px">❚❚</button>' +
      '<span data-k="label" style="min-width:210px;cursor:copy" title="click to copy"></span>' +
      '<input data-k="bar" type="range" min="0" max="' + (N - 1) + '" step="1" style="flex:1;accent-color:#d97757">' +
      '<span data-k="speed" style="cursor:pointer;min-width:34px;text-align:right">1x</span>';
    document.body.appendChild(hud);
    label = hud.querySelector('[data-k=label]'); bar = hud.querySelector('[data-k=bar]');
    hud.querySelector('[data-k=play]').onclick = toggle;
    label.onclick = copyFrame;
    hud.querySelector('[data-k=speed]').onclick = function () { cycleSpeed(1); };
    bar.oninput = function () { playing = false; t = bar.value / M.fps; draw(t); };
    guides = document.createElement('div');
    guides.style.cssText = 'position:absolute;inset:0;pointer-events:none;display:none;z-index:2147483646;' +
      'background:linear-gradient(90deg,transparent calc(33.33% - .5px),#0ff8 0 calc(33.33% + .5px),transparent 0 calc(66.66% - .5px),#0ff8 0 calc(66.66% + .5px),transparent 0),' +
      'linear-gradient(transparent calc(33.33% - .5px),#0ff8 0 calc(33.33% + .5px),transparent 0 calc(66.66% - .5px),#0ff8 0 calc(66.66% + .5px),transparent 0);outline:1px dashed #f0f8;outline-offset:-' + Math.round(Math.min(M.width, M.height) * 0.05) + 'px';
    if (stage) stage.appendChild(guides);
  }
  function paintHud(tt) {
    var f = Math.min(N - 1, Math.round(tt * M.fps));
    label.textContent = 'frame ' + String(f).padStart(4, '0') + '/' + (N - 1) + '  ' + tt.toFixed(3) + 's';
    bar.value = f;
    hud.querySelector('[data-k=play]').textContent = playing ? '❚❚' : '▶';
  }
  function toggle() { playing = !playing; last = performance.now(); if (playing) requestAnimationFrame(tick); draw(t); }
  function step(n) { playing = false; t = (Math.round(t * M.fps) + n) / M.fps; if (M.loop) t = ((t % M.duration) + M.duration) % M.duration; else t = Math.max(0, Math.min(t, (N - 1) / M.fps)); draw(t); }
  function cycleSpeed(dir) { var s = [0.25, 0.5, 1, 2]; speed = s[(s.indexOf(speed) + dir + s.length) % s.length]; hud.querySelector('[data-k=speed]').textContent = speed + 'x'; }
  function copyFrame() { var f = Math.round(t * M.fps); var s = 'frame ' + f + ' (' + t.toFixed(3) + ' s)'; if (navigator.clipboard) navigator.clipboard.writeText(s); label.textContent = 'copied: ' + s; }
  function tick(now) {
    if (!playing) return;
    t += ((now - last) / 1000) * speed; last = now;
    if (!M.loop && t >= M.duration + 1.2) t = 0;   // preview only: hold the end 1.2 s, then replay
    draw(t);
    requestAnimationFrame(tick);
  }

  function start() {
    if (showHud) buildHud();
    fit();
    window.addEventListener('resize', fit);
    if (render) return;               // the renderer calls renderAt(t) itself
    draw(t);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { draw(t); });
    if (playing) { last = performance.now(); requestAnimationFrame(tick); }
    window.addEventListener('keydown', function (e) {
      if (!hud && e.key !== 'h' && e.key !== 'H') return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowRight') step(e.shiftKey ? 10 : 1);
      else if (e.key === 'ArrowLeft') step(e.shiftKey ? -10 : -1);
      else if (e.key === 'Home') { playing = false; t = 0; draw(t); }
      else if (e.key === 'End') { playing = false; t = (N - 1) / M.fps; draw(t); }
      else if (e.key === ']') cycleSpeed(1);
      else if (e.key === '[') cycleSpeed(-1);
      else if (e.key === 'g' || e.key === 'G') { if (guides) guides.style.display = guides.style.display === 'none' ? 'block' : 'none'; }
      else if (e.key === 'c' || e.key === 'C') copyFrame();
      else if (e.key === 'h' || e.key === 'H') { if (hud) { hud.style.display = hud.style.display === 'none' ? 'flex' : 'none'; } }
    });
    window.__player = { play: function () { if (!playing) toggle(); }, pause: function () { playing = false; draw(t); }, seek: function (s) { playing = false; t = s; draw(t); }, get t() { return t; } };
  }

  function whenReady(cb) {
    (function wait() { if (window.__ready === false || window.ready === false) return requestAnimationFrame(wait); cb(); })();
  }
  if (render) { fit(); return; }     // no clock, no rAF: the renderer owns time
  if (document.readyState === 'complete') whenReady(start);
  else window.addEventListener('load', function () { whenReady(start); });
})();
