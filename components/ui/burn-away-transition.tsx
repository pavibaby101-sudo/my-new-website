"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

/* ------------------------------------------------------------------ *
 *  Burn Away — full-screen burn transition (port of the burn field).
 *
 *  FFS — full-frame shader: a ragged noise burn ring sweeps a paper/char
 *        veil over the viewport (toast #f4ede1, char #1c1813 / #0a0908,
 *        rim #ff7a2e, amber #ffb45a, hot core), with rising flame bands
 *        and cinders. Same physics as BurnConfirm's fire.
 *  PFS — particle field: embers (E), ash flakes (F), smoke (S), on a 2D
 *        canvas riding over the shader.
 *  No WebGL → the same ragged contour is traced on Canvas 2D from the
 *  integer-hash fbm (`burnN`) — never a plain crossfade. No
 *  texElementSubImage2D, no images: same output in Brave, Chrome,
 *  Safari and Firefox.
 * ------------------------------------------------------------------ */

export type BurnAwayHandle = {
  run: (
    swap: () => void | Promise<void>,
    options?: { x?: number; y?: number },
  ) => Promise<void>;
};

type Props = {
  className?: string;
};

/* ----------------------------- helpers ---------------------------- */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const sstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOut = (p: number) => p * p * (3 - 2 * p);

type RGB = [number, number, number];
const rgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Paper toast → char → glowing rim, straight from the burn palette. */
const PAL = {
  toast: rgb("#f4ede1"),
  char: rgb("#1c1813"),
  charDeep: rgb("#0a0908"),
  rim: rgb("#ff7a2e"),
  amber: rgb("#ffb45a"),
  hot: rgb("#fff2d4"),
} as const;

const CSS = {
  toast: "#f4ede1",
  char: "#1c1813",
  charDeep: "#0a0908",
  rim: "#ff7a2e",
  amber: "#ffb45a",
  hot: "#fff2d4",
} as const;

/* --------------------- integer hash + fbm (CPU) -------------------- */

/** 32-bit integer hash → [0, 1). Feeds the 2D fallback contour. */
function hashInt(x: number, y: number, seed: number): number {
  let h =
    Math.imul(x | 0, 0x27d4eb2d) ^
    Math.imul(y | 0, 0x165667b1) ^
    Math.imul(seed | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise2(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = hashInt(ix, iy, seed);
  const b = hashInt(ix + 1, iy, seed);
  const c = hashInt(ix, iy + 1, seed);
  const d = hashInt(ix + 1, iy + 1, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** burnN — octave fbm over the integer hash (the shader's `burnN` twin). */
function burnN(x: number, y: number, t: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let px = x + t * 0.07;
  let py = y - t * 0.04;
  for (let o = 0; o < 4; o++) {
    sum += amp * noise2(px, py, seed + o * 17);
    px = px * 2.03 + 17.1;
    py = py * 2.03 + 9.2;
    amp *= 0.5;
  }
  return sum / 0.9375;
}

/* ------------------------------- GLSL ------------------------------ */

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const NOISE = `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5; float s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s / 0.9375;
}
/** burnN — ragged angular lobes; burnF — detail and grain riding the edge. */
float burnN(vec2 dir, float t, float seed) {
  return 0.34 * (fbm(dir * 1.9 + seed + vec2(t * 0.07, -t * 0.05)) - 0.5);
}
float burnF(vec2 q, float t, float seed) {
  float det = fbm(q * 7.0 + seed * 1.7 + vec2(0.0, t * 0.03));
  float fine = vnoise(q * 46.0 + 3.1 + t * 0.4);
  return 0.09 * (det - 0.5) + 0.016 * (fine - 0.5);
}
float speck(vec2 q, float sc, float sp, float sd, float dens, out float r2) {
  vec2 g = q * sc + vec2(sin(u_t * 0.6 + sd) * 0.2, u_t * sp) + sd * 13.7;
  vec2 c = floor(g); vec2 f = fract(g) - 0.5;
  float r = hash21(c + sd); r2 = hash21(c * 1.7 + sd + 5.3);
  vec2 o = (vec2(hash21(c + 1.3), hash21(c + 7.9)) - 0.5) * 0.6;
  float sz = mix(0.045, 0.21, r2 * r2);
  float an = r * 6.2832 + u_t * (r2 - 0.5) * 2.0;
  vec2 v = f - o;
  v = mat2(cos(an), -sin(an), sin(an), cos(an)) * v;
  float chip = length(v * vec2(1.0, 1.0 + 0.7 * r)) + 0.16 * sz * sin(atan(v.y, v.x) * (2.0 + floor(r2 * 3.0)) + r * 21.0);
  float m = 1.0 - smoothstep(sz * 0.35, sz, chip);
  return m * step(r, dens);
}
`;

const FFS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform vec2 u_org;
uniform vec4 u_ctl;   // t, r, mode, seed
uniform vec4 u_env;   // scale, flame, smoke, -
uniform vec3 u_toast;
uniform vec3 u_char;
uniform vec3 u_char0;
uniform vec3 u_rim;
uniform vec3 u_amber;
uniform vec3 u_hot;
#define u_t (u_ctl.x)
#define u_r (u_ctl.y)
#define u_mode (u_ctl.z)
#define u_seed (u_ctl.w)
#define u_scale (u_env.x)
#define u_flame (u_env.y)
#define u_smoke (u_env.z)
${NOISE}
void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 q = (px - u_org) / u_scale;
  vec2 qs = q * vec2(0.86, 1.0);
  float d = length(qs);
  vec2 dir = qs / max(d, 1e-4);
  float pxs = 1.0 / u_scale;

  float grow = smoothstep(0.0, 0.08, u_r);
  float edge = u_r * (1.0 + burnN(dir, u_t, u_seed)) + grow * burnF(q, u_t, u_seed);
  float e = d - edge;                // < 0 on the radius side
  float t = mix(-e, e, u_mode);      // > 0 sheet side, < 0 open side
  float u = max(-t, 0.0);            // distance out into the open side
  float down = smoothstep(-0.3, 0.65, dir.y);
  float up = 1.0 - down;

  float lob = fbm(dir * 1.7 + u_seed + vec2(u_r * 0.9, -u_r * 0.5));
  float det = fbm(q * 7.0 + u_seed * 1.7 + vec2(0.0, u_t * 0.03));
  float wob = fbm(q * 5.0 + vec2(u_seed, u_t * 0.35));
  float wh = (0.010 + 0.030 * wob) * mix(0.6 + 1.1 * down, 1.5 + 1.0 * down, u_mode) * grow;

  vec3 col = vec3(0.0);
  float a = 0.0;

  if (t >= 0.0) {
    // ---- char sheet with a glowing ragged rim ----
    vec3 sheet = mix(u_char0, u_char, smoothstep(0.02, 0.22, t));
    float tex = det * 0.55 + 0.45 * fbm(q * 15.0 + u_seed + vec2(0.0, u_t * 0.05));
    sheet *= mix(0.65, 1.35, tex);
    float f = t < wh ? 1.0 : exp(-(t - wh) / (0.016 + 0.022 * lob));
    vec3 rim = mix(u_char, u_rim * 0.3, smoothstep(0.04, 0.36, f));
    rim = mix(rim, u_rim, smoothstep(0.32, 0.62, f));
    rim = mix(rim, u_amber, smoothstep(0.58, 0.84, f));
    rim = mix(rim, u_hot, smoothstep(0.84, 0.99, f));
    sheet = mix(sheet, rim, smoothstep(0.0, 0.22, f));
    // live cinders left in the burnt field
    float inner = smoothstep(0.0, 0.05, t);
    float dens = inner * 0.05 + u_flame * exp(-t / 0.06) * (0.1 + 1.2 * up * up);
    float r2;
    float m = speck(q, 30.0, 0.22, 1.0, dens * 1.2, r2);
    sheet = mix(sheet, mix(u_amber, u_hot, r2), m * 0.7 * (0.6 + 0.4 * sin(u_t * 3.0 + r2 * 40.0)));
    m = speck(q, 52.0, 0.34, 2.0, dens, r2);
    sheet = mix(sheet, mix(u_rim, u_hot, r2 * 0.8), m * 0.55);
    col = sheet;
    a = 0.5 + 0.5 * smoothstep(0.0, 1.5 * pxs, t);
  } else {
    // ---- toast halo, flames, sparks and smoke on the open side ----
    float toast = exp(-u / (0.022 + 0.035 * lob)) * grow;
    col = mix(u_amber, u_toast, smoothstep(0.004, 0.026, u));
    a = clamp(toast * 0.9, 0.0, 1.0);

    float cn = fbm(vec2(q.x * 6.2 + u_seed, u_t * 0.45));
    float hF = (0.045 + 0.40 * min(u_r, 1.0)) * (0.04 + 2.5 * cn * cn);
    float lick = fbm(vec2(q.x * 7.5 + u_seed, q.y * 4.0 + u_t * 1.25));
    float lick2 = fbm(vec2(q.x * 15.0, q.y * 7.0 + u_t * 2.1));
    float fl = (1.0 - u / max(hF, 1e-3)) * 0.95 + (lick - 0.5) * 1.3 + (lick2 - 0.5) * 0.25;
    fl = clamp(fl, 0.0, 1.0) * down * u_flame;
    vec3 flame = mix(u_rim * 0.35, u_rim, smoothstep(0.0, 0.18, fl));
    flame = mix(flame, u_amber, smoothstep(0.16, 0.42, fl));
    flame = mix(flame, u_hot, smoothstep(0.40, 0.62, fl));
    float fa = smoothstep(0.0, 0.14, fl);
    col = mix(col, flame, fa);
    a = max(a, fa);

    float sd = clamp(u_flame * exp(-u / 0.09) * (0.25 + 0.9 * up * up), 0.0, 0.85);
    float r2;
    float m = speck(q, 26.0, 0.30, 4.0, sd, r2);
    col = mix(col, mix(u_amber, u_hot, r2), m);
    a = max(a, m);
    m = speck(q, 44.0, 0.42, 5.0, sd * 0.8, r2);
    col = mix(col, mix(u_rim, u_amber, r2), m);
    a = max(a, m);

    float sm = fbm(q * 2.2 + vec2(fbm(q * 3.0 + u_t * 0.08) * 1.6, -u_t * 0.12) + u_seed);
    float sa = u_smoke * smoothstep(0.32, 0.78, sm) * 0.5 * exp(-u / 0.30);
    col = mix(col, vec3(0.46, 0.43, 0.40), sa);
    a = max(a, sa);
  }

  a = clamp(a, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}
`;

/* ----------------------------- GL rig ------------------------------ */

type GlRig = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  u: Record<string, WebGLUniformLocation | null>;
};

const FFS_UNIFORMS = [
  "u_res",
  "u_org",
  "u_ctl",
  "u_env",
  "u_toast",
  "u_char",
  "u_char0",
  "u_rim",
  "u_amber",
  "u_hot",
] as const;

/** makeBurn — builds the offscreen WebGL rig (program, quad, uniform map). */
function makeBurn(): GlRig | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  let gl: WebGLRenderingContext | null = null;
  try {
    const attrs: WebGLContextAttributes = {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    };
    gl = (canvas.getContext("webgl", attrs) ||
      canvas.getContext("experimental-webgl", attrs)) as WebGLRenderingContext | null;
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const g: WebGLRenderingContext = gl;

  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = g.createShader(type);
    if (!sh) return null;
    g.shaderSource(sh, src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) {
      g.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(g.VERTEX_SHADER, VERT);
  const fs = compile(g.FRAGMENT_SHADER, FFS);
  if (!vs || !fs) return null;
  const prog = g.createProgram();
  if (!prog) return null;
  g.attachShader(prog, vs);
  g.attachShader(prog, fs);
  g.linkProgram(prog);
  g.deleteShader(vs);
  g.deleteShader(fs);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
    g.deleteProgram(prog);
    return null;
  }

  g.useProgram(prog);
  const buf = g.createBuffer();
  if (!buf) return null;
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(prog, "p");
  g.enableVertexAttribArray(loc);
  g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);

  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const name of FFS_UNIFORMS) u[name] = g.getUniformLocation(prog, name);

  return { canvas, gl: g, prog, u };
}

let rigCache: GlRig | null | undefined;

function getRig(): GlRig | null {
  if (rigCache === undefined) rigCache = makeBurn();
  return rigCache;
}

type BurnFrame = {
  w: number;
  h: number;
  dpr: number;
  ox: number;
  oy: number;
  scale: number;
  r: number;
  mode: number;
  flame: number;
  smoke: number;
  t: number;
  seed: number;
};

function drawFFS(rig: GlRig, f: BurnFrame): void {
  const { gl, u } = rig;
  gl.viewport(0, 0, f.w, f.h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(rig.prog);
  gl.uniform2f(u.u_res ?? null, f.w, f.h);
  gl.uniform2f(u.u_org ?? null, f.ox * f.dpr, f.oy * f.dpr);
  gl.uniform4f(u.u_ctl ?? null, f.t, f.r, f.mode, f.seed);
  gl.uniform4f(u.u_env ?? null, f.scale * f.dpr, f.flame, f.smoke, 0);
  gl.uniform3f(u.u_toast ?? null, PAL.toast[0], PAL.toast[1], PAL.toast[2]);
  gl.uniform3f(u.u_char ?? null, PAL.char[0], PAL.char[1], PAL.char[2]);
  gl.uniform3f(u.u_char0 ?? null, PAL.charDeep[0], PAL.charDeep[1], PAL.charDeep[2]);
  gl.uniform3f(u.u_rim ?? null, PAL.rim[0], PAL.rim[1], PAL.rim[2]);
  gl.uniform3f(u.u_amber ?? null, PAL.amber[0], PAL.amber[1], PAL.amber[2]);
  gl.uniform3f(u.u_hot ?? null, PAL.hot[0], PAL.hot[1], PAL.hot[2]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/* -------------------- Canvas 2D fallback contour ------------------- */

function drawFallback2D(g: CanvasRenderingContext2D, f: BurnFrame): void {
  g.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, f.w / f.dpr, f.h / f.dpr);

  const R = f.r * f.scale;
  if (R < 0.5) return;

  const trace = (k: number) => {
    g.beginPath();
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const lobe = burnN(Math.cos(a) * 1.9, Math.sin(a) * 1.9, f.t, f.seed);
      const det = burnN(Math.cos(a) * 7, Math.sin(a) * 7, f.t, f.seed + 11);
      const rr = R * k * (1 + 0.34 * (lobe - 0.5) + 0.12 * (det - 0.5));
      const x = f.ox + (Math.cos(a) * rr) / 0.86;
      const y = f.oy + Math.sin(a) * rr;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
  };

  if (f.mode === 0) {
    // char sheet inside the contour
    trace(1);
    const grad = g.createRadialGradient(f.ox, f.oy, 0, f.ox, f.oy, R);
    grad.addColorStop(0, CSS.charDeep);
    grad.addColorStop(0.82, CSS.char);
    grad.addColorStop(1, CSS.char);
    g.fillStyle = grad;
    g.fill();

    // hot rim, clipped to the sheet
    g.save();
    trace(1);
    g.clip();
    trace(1);
    g.shadowColor = CSS.rim;
    g.shadowBlur = 34;
    g.strokeStyle = CSS.rim;
    g.lineWidth = 18;
    g.stroke();
    g.shadowBlur = 14;
    g.strokeStyle = CSS.amber;
    g.lineWidth = 8;
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = CSS.hot;
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();

    // toast halo ahead of the line
    trace(1.012);
    g.strokeStyle = "rgba(244,237,225,0.42)";
    g.lineWidth = 6;
    g.stroke();
    trace(1.03);
    g.strokeStyle = "rgba(244,237,225,0.16)";
    g.lineWidth = 14;
    g.stroke();
    trace(1.05);
    g.strokeStyle = "rgba(255,122,46,0.34)";
    g.lineWidth = 18;
    g.stroke();
  } else {
    // reveal: full char, hot rim, then cut the ragged hole out
    g.fillStyle = CSS.charDeep;
    g.fillRect(0, 0, f.w / f.dpr, f.h / f.dpr);

    trace(1);
    g.save();
    g.shadowColor = CSS.rim;
    g.shadowBlur = 40;
    g.strokeStyle = CSS.rim;
    g.lineWidth = 20;
    g.stroke();
    g.shadowBlur = 16;
    g.strokeStyle = CSS.amber;
    g.lineWidth = 8;
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = CSS.hot;
    g.lineWidth = 3;
    g.stroke();
    g.restore();

    g.globalCompositeOperation = "destination-out";
    trace(1);
    g.fillStyle = "#000";
    g.fill();
    g.globalCompositeOperation = "source-over";

    trace(0.98);
    g.strokeStyle = "rgba(244,237,225,0.2)";
    g.lineWidth = 10;
    g.stroke();
  }
}

/* --------------------------- PFS particles -------------------------- */

type Ember = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  hot: number;
};
type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  rot: number;
  vr: number;
  lit: number;
};
type Smoke = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  grow: number;
  seed: number;
};

const TAU = Math.PI * 2;
const COVER_MS = 600;
const REVEAL_MS = 650;
const EMBER_CAP = 140;
const FLAKE_CAP = 80;
const SMOKE_CAP = 40;

function drawPFS(
  ctx: CanvasRenderingContext2D,
  embers: Ember[],
  flakes: Flake[],
  smoke: Smoke[],
): void {
  // smoke — soft warm grey, behind everything
  ctx.globalCompositeOperation = "source-over";
  for (const s of smoke) {
    const k = clamp(s.life / s.max, 0, 1);
    const fade = Math.sin(Math.PI * k) * 0.13;
    if (fade <= 0.005) continue;
    const rad = s.size * (1 + k * s.grow);
    const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rad);
    gr.addColorStop(0, `rgba(146,136,124,${fade.toFixed(3)})`);
    gr.addColorStop(0.55, `rgba(120,110,98,${(fade * 0.5).toFixed(3)})`);
    gr.addColorStop(1, "rgba(110,100,90,0)");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(s.x, s.y, rad, 0, TAU);
    ctx.fill();
  }

  // flakes — ash chips tumbling up, a few still lit
  for (const f of flakes) {
    const k = clamp(f.life / f.max, 0, 1);
    const alpha = Math.min(1, (1 - k) * 2.2) * 0.85;
    if (alpha <= 0.01) continue;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.fillStyle =
      f.lit > 0.86
        ? `rgba(255,150,66,${alpha.toFixed(3)})`
        : `rgba(${Math.round(30 + f.lit * 56)},${Math.round(24 + f.lit * 40)},${Math.round(
            18 + f.lit * 24,
          )},${alpha.toFixed(3)})`;
    ctx.fillRect(-f.size / 2, -f.size / 2, f.size, f.size * 0.62);
    ctx.restore();
  }

  // embers — additive sparks
  ctx.globalCompositeOperation = "lighter";
  for (const e of embers) {
    const k = Math.max(0, 1 - e.life / e.max);
    const flick = 0.7 + 0.3 * Math.sin(e.life * 0.021 + e.hot * 31);
    const alpha = Math.pow(k, 1.35) * flick;
    if (alpha <= 0.012) continue;
    const rad = e.size * (0.5 + 0.5 * k);
    ctx.fillStyle = `rgba(255,138,52,${(alpha * 0.22).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(e.x, e.y, rad * 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(255,${Math.round(182 + e.hot * 60)},${Math.round(
      96 + e.hot * 92,
    )},${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(e.x, e.y, rad, 0, TAU);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}

/* ---------------------------- sequence ----------------------------- */

async function runBurnSequence(
  canvas: HTMLCanvasElement,
  rig: GlRig | null,
  swap: () => void | Promise<void>,
  options: { x?: number; y?: number },
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    await swap();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const w = Math.max(1, Math.round(vw * dpr));
  const h = Math.max(1, Math.round(vh * dpr));
  canvas.width = w;
  canvas.height = h;
  if (rig) {
    if (rig.canvas.width !== w) rig.canvas.width = w;
    if (rig.canvas.height !== h) rig.canvas.height = h;
  }

  const ox = clamp(typeof options.x === "number" ? options.x : vw / 2, 0, vw);
  const oy = clamp(typeof options.y === "number" ? options.y : vh / 2, 0, vh);
  const scale = Math.max(1, Math.min(vw, vh));

  // farthest corner, in q units, matching the shader's 0.86 x squeeze
  let reach = 0;
  const corners = [
    [0, 0],
    [vw, 0],
    [0, vh],
    [vw, vh],
  ] as const;
  for (const c of corners) {
    reach = Math.max(reach, Math.hypot(((c[0] - ox) / scale) * 0.86, (c[1] - oy) / scale));
  }
  // generous margin: the ragged edge dips to ~0.83 of r
  const rmax = reach * 1.55 + 0.1;
  const seed = 3.1 + Math.random() * 5.4;

  // cover: BurnConfirm's burn curve, straight port
  const radiusAt = (p: number) =>
    rmax * (0.11 * (1 - Math.pow(1 - Math.min(1, p / 0.12), 2)) + 0.6 * p + 0.29 * Math.pow(p, 8));
  // reveal: the hole opens from the same origin
  const holeAt = (p: number) => rmax * easeInOut(p);

  canvas.style.visibility = "visible";
  canvas.style.pointerEvents = "auto";
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const t0 = performance.now();
  const embers: Ember[] = [];
  const flakes: Flake[] = [];
  const smoke: Smoke[] = [];
  const acc = { e: 0, f: 0, s: 0 };

  const rimPoint = (r: number, spread: number) => {
    const a = Math.random() * TAU;
    const rr = r * (1 + (Math.random() - 0.5) * spread);
    return { a, x: ox + (Math.cos(a) * rr * scale) / 0.86, y: oy + Math.sin(a) * rr * scale };
  };

  const addEmber = (r: number) => {
    if (embers.length >= EMBER_CAP) return;
    const pt = rimPoint(r, 0.08);
    const out = 20 + Math.random() * 170;
    embers.push({
      x: pt.x,
      y: pt.y,
      vx: Math.cos(pt.a) * out + (Math.random() - 0.5) * 46,
      vy: Math.sin(pt.a) * out * 0.55 - (26 + Math.random() * 130),
      life: 0,
      max: 420 + Math.random() * 820,
      size: 0.9 + Math.random() * 2.4,
      hot: Math.random(),
    });
  };

  const addFlake = (r: number) => {
    if (flakes.length >= FLAKE_CAP) return;
    const pt = rimPoint(r, 0.1);
    const out = 12 + Math.random() * 76;
    flakes.push({
      x: pt.x,
      y: pt.y,
      vx: Math.cos(pt.a) * out + (Math.random() - 0.5) * 30,
      vy: Math.sin(pt.a) * out * 0.4 - (16 + Math.random() * 58),
      life: 0,
      max: 700 + Math.random() * 900,
      size: 2 + Math.random() * 5.5,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 0.004,
      lit: Math.random(),
    });
  };

  const addSmoke = (r: number) => {
    if (smoke.length >= SMOKE_CAP) return;
    const pt = rimPoint(r, 0.12);
    smoke.push({
      x: pt.x,
      y: pt.y,
      vx: Math.cos(pt.a) * (8 + Math.random() * 24) + (Math.random() - 0.5) * 14,
      vy: -(14 + Math.random() * 46),
      life: 0,
      max: 900 + Math.random() * 900,
      size: 22 + Math.random() * 34,
      grow: 1.2 + Math.random() * 1.4,
      seed: Math.random() * 100,
    });
  };

  let emberList: Ember[] = embers;
  let flakeList: Flake[] = flakes;
  let smokeList: Smoke[] = smoke;

  const stepParticles = (dt: number) => {
    const s = dt / 1000;
    for (const e of emberList) {
      e.life += dt;
      e.vy -= 190 * s; // buoyancy
      e.vx *= 1 - Math.min(0.9, 1.5 * s);
      e.vy *= 1 - Math.min(0.9, 0.45 * s);
      e.x += e.vx * s + Math.sin(e.life * 0.013 + e.hot * 40) * 26 * s;
      e.y += e.vy * s;
    }
    emberList = emberList.filter((e) => e.life < e.max);

    for (const f of flakeList) {
      f.life += dt;
      f.vx *= 1 - Math.min(0.9, 1.1 * s);
      f.vy *= 1 - Math.min(0.9, 0.9 * s);
      f.rot += f.vr * dt;
      f.x += f.vx * s + Math.sin(f.life * 0.008 + f.rot * 3) * 24 * s;
      f.y += f.vy * s;
    }
    flakeList = flakeList.filter((f) => f.life < f.max);

    for (const m of smokeList) {
      m.life += dt;
      m.vx *= 1 - Math.min(0.9, 0.6 * s);
      m.vy -= 10 * s;
      m.x += m.vx * s + Math.sin(m.life * 0.0016 + m.seed) * 10 * s;
      m.y += m.vy * s;
    }
    smokeList = smokeList.filter((m) => m.life < m.max);
  };

  const drawScene = (now: number, frame: Omit<BurnFrame, "w" | "h" | "dpr" | "ox" | "oy" | "scale">) => {
    const full: BurnFrame = { w, h, dpr, ox, oy, scale, ...frame };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    if (rig) {
      drawFFS(rig, full);
      ctx.drawImage(rig.canvas, 0, 0);
    } else {
      drawFallback2D(ctx, full);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPFS(ctx, emberList, flakeList, smokeList);
    void now;
  };

  let phase: "cover" | "hold" | "reveal" | "done" = "cover";
  let phaseStart = t0;
  let last = t0;
  let coverDone: (() => void) | null = null;
  let revealDone: (() => void) | null = null;
  let raf = 0;

  const step = (now: number) => {
    raf = 0;
    const dt = Math.min(48, Math.max(0, now - last));
    last = now;

    const tSec = (now - t0) / 1000;
    let p = 0;
    let r = 0;
    let mode = 0;
    let flame = 0;
    let smokeEnv = 0;
    let active = false;

    if (phase === "cover") {
      p = clamp((now - phaseStart) / COVER_MS, 0, 1);
      r = p >= 1 ? rmax : radiusAt(p);
      mode = 0;
      flame = 1 - sstep(0.78, 0.98, p);
      smokeEnv = 0.35 + 0.4 * p;
      active = p < 1;
      if (p >= 1 && coverDone) {
        const done = coverDone;
        coverDone = null;
        done();
      }
    } else if (phase === "hold") {
      r = rmax;
      mode = 0;
    } else if (phase === "reveal") {
      p = clamp((now - phaseStart) / REVEAL_MS, 0, 1);
      r = holeAt(p);
      mode = 1;
      flame = 1 - sstep(0.8, 1, p);
      smokeEnv = 0.5 * (1 - sstep(0.45, 1, p));
      active = p < 1;
      if (p >= 1 && revealDone) {
        const done = revealDone;
        revealDone = null;
        done();
      }
    }

    if (active && r > 0.004) {
      const perim = TAU * r * scale;
      acc.e += clamp(perim * 0.055, 0, 520) * dt / 1000;
      acc.f += clamp(perim * 0.026, 0, 260) * dt / 1000;
      acc.s += clamp(perim * 0.011, 0, 110) * dt / 1000;
      while (acc.e >= 1) {
        acc.e -= 1;
        addEmber(r);
      }
      while (acc.f >= 1) {
        acc.f -= 1;
        addFlake(r);
      }
      while (acc.s >= 1) {
        acc.s -= 1;
        addSmoke(r);
      }
    }

    stepParticles(dt);
    drawScene(now, { r, mode, flame, smoke: smokeEnv, t: tSec, seed });

    if (phase !== "done") raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);

  try {
    await new Promise<void>((resolve) => {
      coverDone = resolve;
    });
    phase = "hold";
    await swap();
    phase = "reveal";
    phaseStart = performance.now();
    await new Promise<void>((resolve) => {
      revealDone = resolve;
    });
  } finally {
    phase = "done";
    if (raf) cancelAnimationFrame(raf);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    canvas.style.visibility = "hidden";
    canvas.style.pointerEvents = "";
  }
}

/* --------------------------- component ----------------------------- */

export const BurnAwayTransition = forwardRef<BurnAwayHandle, Props>(function BurnAwayTransition(
  { className = "" },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const busyRef = useRef(false);

  useImperativeHandle(
    ref,
    () => ({
      run: async (swap, options = {}) => {
        if (busyRef.current) return;
        const canvas = canvasRef.current;
        const reduced =
          typeof window !== "undefined" &&
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!canvas || reduced) {
          await swap();
          return;
        }
        busyRef.current = true;
        try {
          await runBurnSequence(canvas, getRig(), swap, options);
        } finally {
          busyRef.current = false;
        }
      },
    }),
    [],
  );

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[99998] h-screen w-screen ${className}`}
      style={{ visibility: "hidden" }}
    />
  );
});

export default BurnAwayTransition;
