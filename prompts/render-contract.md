# The render contract

Paste under any motion prompt so every frame can be rendered, checked and fixed.

```
Output one self-contained HTML file. Only the libraries the prompt names, pinned to an exact version.
No network requests except fonts and those pinned libraries.
Declare window.MOTION = { width, height, fps, duration, loop }.
Every frame must be a pure function of time t, in seconds.
If JavaScript drives any motion, expose window.renderAt(t) that draws exactly that frame (it may be async).
Animate with CSS keyframes, the Web Animations API, SVG, Canvas 2D or WebGL.
No Date.now, no setTimeout or setInterval starts, no unseeded Math.random, no CSS transitions,
no state carried from the previous frame. With ?t= or ?render=1, never start requestAnimationFrame.
Set window.__ready = true after fonts and assets load.
Loops: render frames 0 to N-1 only, and frame N-1 must flow into frame 0. Frame 0 is a finished composition.
If you use Motion (motion.dev): MotionGlobalConfig.useManualTiming = true and processFrame(0) before any animate();
build one paused timeline; renderAt = t => { tl.time = t; processFrame(t * 1000) }.
```

Each line closes one way a render goes wrong: a clock or timer makes frame 84 different on every run; unseeded randomness makes shapes jitter between frames; rendering frame N of a loop shows the first frame twice (the hiccup at the seam). When a new fix works, add it here: the contract is the lab's memory.
