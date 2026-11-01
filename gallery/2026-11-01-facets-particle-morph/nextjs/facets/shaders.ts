/**
 * Facets shaders (GLSL ES 3.00), ported from the approved prototype (qa/facets-proto/index.html), where they
 * ran under three.js RawShaderMaterial. One program, one draw call: the morph runs here between two static
 * target buffers (aFrom, aTo: the segment's VAO picks them), and JS sends uniforms only.
 * Every form is Int16 x, y, z over +/- 8 world units plus role*2048 + sub*1024 + q(c1)*32 + q(c2) in w (pack.mjs);
 * sub is a second ink inside a role (MATH rev 2: role 8 sub 1 the mesh lines, role 11 sub 1 the floor contours).
 */
export const VERT = /* glsl */ `#version 300 es
precision highp float; precision highp int;
uniform mat4 uProjM; uniform mat4 uViewM; uniform vec3 uCamPos;
uniform int uSeg; uniform float uM; uniform vec3 uOrdAxis; uniform vec2 uOrd; uniform vec4 uRelOrd;
uniform float uIntroT, uLockR, uTime, uAmb, uSizeScale, uPoseR, uFade, uSecTop, uRelSize, uRelLift;
uniform vec3 uCamRight; uniform vec2 uShift; uniform vec2 uView;
// STEP-DOWN: points from index x on draw at alpha y (a particle rung fading its tail; (1e9, 1) otherwise)
uniform vec2 uThin;
// IDLE SPIN: the mark's turn about its leaning axis (the identity at the front; engine.ts SPIN)
uniform mat3 uSpin;
uniform vec3 uLo[16]; uniform vec3 uHi[16]; uniform vec3 uSn[16]; uniform float uSz[16]; uniform vec3 uMid8;
// HOLD SWEEP: the time slice's world z, its strength (0 off) and its half width (engine.ts SWEEP)
uniform vec3 uSweep;
in vec4 aFrom; in vec4 aTo; in vec3 aRel; in vec4 aSeed; in vec4 aAux;
out vec3 vCol; out vec3 vSnow; out float vA; out float vFog; out float vSize;
const float QS = 8.0 / 32767.0; const float PI = 3.14159265;
void decode(vec4 a, out vec3 p, out int role, out float sub, out float c1, out float c2) {
  p = a.xyz * QS;
  float r = floor(a.w / 2048.0 + 1e-4), rem = a.w - r * 2048.0;
  sub = step(1023.5, rem); rem -= sub * 1024.0;
  float q1 = floor(rem / 32.0 + 1e-4);
  role = int(r + 0.5); c1 = q1 / 31.0; c2 = (rem - q1 * 32.0) / 31.0;
}
// MATH (role 8): c1 the value ramp, deep surface blue to mid to ice; c2 the baked light (0.35 to 1)
vec3 ramp8(float c1) { return c1 < 0.5 ? mix(uLo[8], uMid8, c1 * 2.0) : mix(uMid8, uHi[8], c1 * 2.0 - 1.0); }
vec3 roleColor(int r, float sub, float c1, float c2) {
  // the mesh: its value's own ink, held to 0.65 of it on the slope and plateau (c1 over 0.5), so it reads as a
  // line by its density and size and always stays below the announcement step
  if (r == 8) return sub > 0.5 ? ramp8(c1) * c2 * mix(1.0, 0.65, smoothstep(0.42, 0.58, c1)) : ramp8(c1) * c2;
  // a floor contour takes its level's ink (drawn faint: roleAlpha)
  if (r == 11 && sub > 0.5) return ramp8(c1);
  return mix(uLo[r], uHi[r], c1) * c2;
}
float roleSize(int r, float sub, float c1, vec3 p) {
  if (sub > 0.5) return uSz[r] * (r == 8 ? 1.2 : 1.25);
  // the announcement step (MATH world x: S 50 at -2.72, the strike at 0): 3.2 px on the slope below S 82, where
  // its tall wall spreads its points thin, easing to its own 2.8 px by the strike
  if (r == 10) return uSz[r] * (1.0 + 0.142857 * (1.0 - smoothstep(-1.0, 0.0, p.x)));
  return uSz[r] * ((r == 6 || r == 7) ? mix(0.65, 1.0, c1) : 1.0);
}
float roleAlpha(int r, float sub) { return r == 11 && sub > 0.5 ? 0.4 : 1.0; }
// HOLD SWEEP: how much the slice lights a MATH particle on the surface at p (fill, mesh, boundary, payoff edge;
// the announcement step keeps its own ink, so it stays the hero as the slice crosses it): a calm core and a
// faint wake behind it, toward TODAY
float sweepAt(int r, vec3 p) {
  if (uSweep.y <= 0.0 || r < 8 || r > 12 || r == 10 || r == 11) return 0.0;
  float d = (p.z - uSweep.x) / uSweep.z;
  return uSweep.y * (exp(-d * d) + 0.22 * exp(-0.06 * d * d) * step(d, 0.0));
}
vec3 swept(vec3 c, float k) { return mix(c, uHi[0], clamp(k, 0.0, 1.0) * 0.24); }
// curl of a 3-octave sum-of-sines vector potential (frequencies 0.9, 1.7, 3.1)
vec3 curl(vec3 p) {
  vec3 c = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float f = k == 0 ? 0.9 : (k == 1 ? 1.7 : 3.1), a = 1.0 / (3.0 * f);
    vec3 q = p * f + vec3(1.7, 4.1, 2.3) * float(k);
    float sx = sin(q.x), cx = cos(q.x), sy = sin(q.y), cy = cos(q.y), sz = sin(q.z), cz = cos(q.z);
    c += f * a * vec3(-sx * sy - cz * cx, -sy * sz - cx * cy, -sz * sx - cy * cz);
  }
  return c;
}
float springAt(float t) {   // SPRING.premium: zeta 0.8, 2 Hz, closed form
  if (t <= 0.0) return 0.0;
  float w = 12.566371, wd = w * 0.6;
  return 1.0 - exp(-0.8 * w * t) * (cos(wd * t) + 1.3333333 * sin(wd * t));
}
vec3 seedDir(vec4 s) {
  float z = fract(s.y * 13.731 + s.w * 3.17) * 2.0 - 1.0, a = 6.2831853 * fract(s.z * 7.317 + s.x * 1.93);
  float r = sqrt(max(0.0, 1.0 - z * z));
  return vec3(r * cos(a), z, r * sin(a));
}
float quart(float p) { return p < 0.5 ? 8.0 * p * p * p * p : 1.0 - pow(-2.0 * p + 2.0, 4.0) / 2.0; }
void main() {
  vec3 pF, pT; int iF, iT; float sF, sT, c1F, c2F, c1T, c2T;
  decode(aFrom, pF, iF, sF, c1F, c2F); decode(aTo, pT, iT, sT, c1T, c2T);
  float alpha = float(gl_VertexID) >= uThin.x ? uThin.y : 1.0;
  // IDLE SPIN: the construction circle and chord (role 1) fade as the ring's plane turns edge-on, so it never
  // flattens into a bright slash across the mark (full to about 60 degrees off the front, gone by about 78);
  // 1 at the front and in the intro (uSpin the identity), and M1 lifts each particle back as it flies
  float ringA = 1.0;
  if (uSeg <= 1) {                       // intro: each stroke particle falls 0.6 along the lock view ray
    if (iF == 1) ringA = smoothstep(0.2, 0.55, abs(uSpin[2][2]));
    float dt = uIntroT - aAux.x * 1.6;
    alpha *= clamp(dt / 0.12, 0.0, 1.0);
    pF += normalize(vec3(0.0, 0.0, uLockR) - pF) * 0.6 * (1.0 - springAt(dt));
    // the mark turns where it stands; M1 flies each particle from its turned place to LAW's own pose, so the
    // turn eases out particle by particle across the morph
    pF = uSpin * pF;
    if (uSeg == 0) pT = pF;
  }
  vec3 sd = seedDir(aSeed);
  vec3 drift = sd * (0.005 * uAmb * sin(6.2831853 * uTime / (6.0 + 4.0 * aAux.z) + 6.2831853 * aAux.y));
  float e = 0.0;
  float sizeJ = 0.9 + 0.2 * aSeed.w;
  if (uSeg == 4) {
    // RELEASE: the projected MATH position mixes to its card target in screen space
    vec3 P3 = pF + drift;
    vec4 vp = uViewM * vec4(P3, 1.0); vp.z = min(vp.z, -4.0);
    vec4 c3 = uProjM * vp; c3.xy += uShift * c3.w;
    vec2 n3 = c3.xy / c3.w;
    // phones: the pouring form rides up with the stage at a fraction of its speed (uRelLift px, engine.ts)
    vec2 a = vec2((n3.x * 0.5 + 0.5) * uView.x, (0.5 - n3.y * 0.5) * uView.y - uRelLift);
    vec2 b = vec2(aRel.x, uSecTop + aRel.y);
    // the pour sweeps left to right (target x, then y inside a column), the morphs' stagger (spread 0.65,
    // flight 0.35), and a shallow bow that always lifts before it falls, capped at 64 px; curl 5 px
    float ord = 0.80 * clamp((aRel.x - uRelOrd.z) * uRelOrd.w, 0.0, 1.0) + 0.20 * clamp((aRel.y - uRelOrd.x) * uRelOrd.y, 0.0, 1.0);
    float d = min(0.65, 0.60 * ord + 0.05 * aSeed.x);
    e = quart(clamp((uM - d) / 0.35, 0.0, 1.0));
    vec2 mid = 0.5 * (a + b), dv = b - a; float Lp = max(length(dv), 1.0);
    vec2 perp = vec2(-dv.y, dv.x) / Lp; if (perp.y > 0.0) perp = -perp;
    vec2 C = mid + perp * min(64.0, Lp * (0.05 + 0.05 * aSeed.y));
    float ie = 1.0 - e, s = sin(PI * e);
    vec2 px = ie * ie * a + 2.0 * ie * e * C + e * e * b;
    px += 5.0 * s * s * curl(vec3(px / 220.0, aSeed.z * 10.0)).xy;
    int iR = int(aRel.z + 0.5);
    float depth = -vp.z;
    // a sweep still fading as the release starts lights its slice until the particle leaves
    float kS = sweepAt(iF, pF) * (1.0 - e);
    float s3 = roleSize(iF, sF, c1F, pF) * uSizeScale * clamp(uPoseR / depth, 0.6, 1.8) * sizeJ * (1.0 + 0.08 * kS);
    float mixC = smoothstep(0.35, 0.65, e);
    vCol = mix(swept(roleColor(iF, sF, c1F, c2F), kS), roleColor(iR, 0.0, 1.0, 1.0), mixC);
    vSnow = mix(uSn[iF], uSn[iR], mixC);
    vSize = mix(s3, uSz[iR] * uRelSize, e) * (1.0 + 0.3 * s);
    vFog = mix(clamp((depth - (uPoseR - 2.0)) / 5.5, 0.0, 1.0) * 0.65, 0.0, e);
    vA = alpha * uFade * mix(roleAlpha(iF, sF), 1.0, mixC);
    gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, mix(c3.z / c3.w, 0.0, e), 1.0);
    gl_PointSize = vSize + 1.0;
    return;
  }
  vec3 P = pF;
  if (uSeg >= 1) {
    float ord = clamp((dot(pT, uOrdAxis) - uOrd.x) * uOrd.y, 0.0, 1.0);
    float rd = (uSeg == 2 && (iT == 6 || iT == 7)) ? 0.08 : 0.0;
    // stagger spread 0.65 against a 0.35 flight: at m 0.5 about a quarter fly, a third have landed and a third
    // are still home, so the old form and the new one both stand in every in-between frame
    float d = min(0.65, 0.60 * ord + 0.05 * aSeed.x + rd);
    e = quart(clamp((uM - d) / 0.35, 0.0, 1.0));
    if (e >= 1.0) P = pT;
    else if (e > 0.0) {
      vec3 mid = 0.5 * (pF + pT);
      float Ld = clamp(length(pT - pF), 0.6, 6.0);
      vec3 dir = normalize(sd + 0.6 * normalize(uCamPos - mid) + 0.3 * uCamRight);
      float bow = min(0.6, (0.06 + 0.10 * aSeed.y) * Ld) * (aSeed.y > 0.98 ? 1.5 : 1.0);   // 2 percent fly a little wider
      vec3 C = mid + dir * bow;
      float ie = 1.0 - e, s = sin(PI * e);
      P = ie * ie * pF + 2.0 * ie * e * C + e * e * pT;
      // particles bound for a line (law lines, map outline, boundary, step, floor frame and contours, expiry
      // edge, the MATH mesh) travel clean
      float cs = (iT == 3 || iT == 4 || iT == 9 || iT == 10 || iT == 11 || iT == 12 || (iT == 8 && sT > 0.5)) ? 0.0 : 0.12;
      P += cs * s * s * curl(0.42 * P + aSeed.z * 10.0);
    }
  }
  P += drift;
  alpha *= mix(ringA, 1.0, e);
  float mixC = smoothstep(0.35, 0.65, e);
  // HOLD SWEEP (M3 only: MATH is the destination there): the slice lights the particles that have landed
  float kS = uSeg == 3 ? sweepAt(iT, pT) * e : 0.0;
  vCol = mix(roleColor(iF, sF, c1F, c2F), swept(roleColor(iT, sT, c1T, c2T), kS), mixC);
  vSnow = mix(uSn[iF], uSn[iT], mixC);
  vec4 vp = uViewM * vec4(P, 1.0);
  vp.z = min(vp.z, -4.0);                // never closer than 4 units: nothing crosses the near plane
  float depth = -vp.z;
  vec4 clip = uProjM * vp;
  clip.xy += uShift * clip.w;            // lens shift
  vSize = mix(roleSize(iF, sF, c1F, pF), roleSize(iT, sT, c1T, pT), e) * uSizeScale * clamp(uPoseR / depth, 0.6, 1.8) * (1.0 + 0.3 * sin(PI * e)) * sizeJ * (1.0 + 0.08 * kS);
  vFog = clamp((depth - (uPoseR - 2.0)) / 5.5, 0.0, 1.0) * 0.65;
  vA = alpha * uFade * mix(roleAlpha(iF, sF), roleAlpha(iT, sT), mixC);
  gl_Position = clip;
  gl_PointSize = vSize + 1.0;
}`;

export const FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform float uSeamY; uniform vec3 uBg; uniform vec3 uSnowBg;
in vec3 vCol; in vec3 vSnow; in float vA; in float vFog; in float vSize;
out vec4 fragColor;
void main() {
  float rpx = length(gl_PointCoord * 2.0 - 1.0) * (vSize + 1.0) * 0.5;
  float a = clamp(vSize * 0.5 - rpx + 0.5, 0.0, 1.0) * vA;
  if (a < 0.02) discard;
  // the seam: below the stage's bottom edge every fragment takes its snow ink
  vec3 c = gl_FragCoord.y < uSeamY ? mix(vSnow, uSnowBg, vFog * 0.77) : mix(vCol, uBg, vFog);
  fragColor = vec4(c * a, a);
}`;
