/* HOMEPAGE TIMELINE (scene for agents/player.js, story in agents/story-home.js).
   Disorder, then order.
     clocks    four systems adrift in space, each on its own timeline and its own clock; nothing lines up
     question  the camera moves in on two of them: a payment and an agreement; which came first?
     line      the Clockchain line shoots through on the real time of the live clock above, a wave runs out from it, and
               every timeline swings round and locks in parallel to it. Then the view settles flat
     log       flat, because left to right is the easiest way to read time (on a phone: bottom to top): every system logs
               its events onto the line: green ring, timestamp, sealed by the next block
     world     the camera tips over and the flat line becomes a road through time; more systems join
     end       the whole record from above, still running
   Once locked, all lanes lie on one ground plane, so flat and deep are the same drawing seen from two places.
   Everything is a function of story time, so pauses, seeks and ?t= freezes always look right.
   Line, mark and colour code follows scene-a.js, so both animations share one look. */
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';

THREE.ColorManagement.enabled = false;   /* site hex colours in, the same hex out */
const V3 = THREE.Vector3;
const RAD = THREE.MathUtils.degToRad;

/* ---------- maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eout = (x) => 1 - Math.pow(1 - x, 3);
const sine = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const backOut = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const win = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));

/* ---------- world: one unit of depth is one second ---------- */
const HEAD = 0.8;                       /* marker height once the view has depth */
const TA0 = -16, TA1 = 72;              /* the drawn stretch of time, story seconds */
const zT = (T) => -T;
const X = 0.25;                         /* half width of the ledger */

/* the four systems of Jeff's opening line. off: how far each one's own clock is out, in seconds */
const SYS = [
  { x: -2.3,  at: 0.05, off: 4.38,   name: 'Bank',     icon: 'bank' },
  { x: -1.15, at: 0.5, off: -7.71,  name: 'Law firm', icon: 'deal' },
  { x: 1.15,  at: 0.95, off: 11.83,  name: 'AI agent', icon: 'chip' },
  { x: 2.3,   at: 1.45, off: -2.56,  name: 'Drone',    icon: 'drone' },
];
/* what they log, in order */
const LOGS = [
  { T: 17.3, p: 0, noun: 'Payment' },
  { T: 19.2, p: 1, noun: 'Agreement' },
  { T: 21.1, p: 2, noun: 'AI interaction' },
  { T: 23.0, p: 3, noun: 'Decision' },
];
/* systems that join later, unnamed */
const MORE = [-3.45, 3.45, -4.6, 4.6, -5.75, 5.75];
const ORDER = [4, 1, 7, 2, 0, 5, 3, 6, 9, 1, 8, 2, 4, 0, 7, 3, 5, 2, 6, 1, 8, 0, 9, 3];
const GAPS = [0.44, 0.31, 0.52, 0.36, 0.47, 0.29, 0.41];

const IC = {
  bank: '<path d="M2.4 6.3 8 2.7l5.6 3.6zM4.2 8.2v3.6M8 8.2v3.6M11.8 8.2v3.6M2.4 13.6h11.2"/>',
  deal: '<path d="M3.6 1.9h5.6l3.2 3.2v9H3.6zM9 1.9v3.4h3.4M5.6 10.9c.8-1.7 1.4-1.7 1.5-.3.1 1.2.8 1 1.3.1.4-.7.9-.5 2 .1"/>',
  chip: '<rect x="4" y="4" width="8" height="8" rx="1.8"/><path d="M6.4 1.8V4M9.6 1.8V4M6.4 12v2.2M9.6 12v2.2M1.8 6.4H4M1.8 9.6H4M12 6.4h2.2M12 9.6h2.2"/>',
  drone: '<circle cx="3.7" cy="4" r="2"/><circle cx="12.3" cy="4" r="2"/><circle cx="3.7" cy="12" r="2"/><circle cx="12.3" cy="12" r="2"/><path d="M5.2 5.4l5.6 5.2M10.8 5.4l-5.6 5.2"/>',
  check: '<path d="M3.2 8.6l3 3 6.6-7.2"/>',
};
const svg = (k) => '<svg viewBox="0 0 16 16" aria-hidden="true">' + IC[k] + '</svg>';

/* ---------- state ---------- */
let R, scene, cam, root, layer, W = 1, H = 1, SM = false, C = null, PAL = {}, ST = {}, TOTAL = 35;
let hooks = [], lineMats = [], ACT = [], LABELS = [];
const viewHU = { value: 400 }, fogU = { value: new THREE.Vector2(100, 200) };
const F = { T: 0, z: 0, m: 0, end: 0 };          /* m: 0 flat, 1 deep; end: 0..1 the closing crane */
const sx = () => (SM ? 0.9 : 1);                 /* phone: the lanes draw in a little */
/* where the present sits across a wide stage; and on a narrower one the seconds draw closer, so all four events stay in view */
const nowAt = () => clamp(1 - 300 / W, 0.46, 0.68);
const TALL = 6.5;                                /* units a flat view shows from top to bottom */
const WIDE = 5.35;                               /* units a phone's flat view shows from side to side */
const sz = () => (SM ? clamp((0.63 * H - 24) / 7.4 / (W / WIDE), 0.5, 1) : clamp((nowAt() * W - 80) / 7.4 / (H / TALL), 0.48, 1));

/* ---------- time: the same time as the live clock on the page ---------- */
const DAY = 86400;
let CLOCK0 = 0, clockSet = false, played = false, wallOff = 0, lastTxt = '', stampRev = 0;
const wall = () => (((Date.now() / 1000 + wallOff) % DAY) + DAY) % DAY;
const apart = (a, b) => { const x = (((a - b) % DAY) + DAY) % DAY; return Math.min(x, DAY - x); };
function readLiveClock() {
  const e = document.getElementById('cw-time'); if (!e) return;
  const txt = e.textContent;
  /* only a reading that has just changed is fresh: the live clock may rest while it is off screen */
  if (txt !== lastTxt && lastTxt) {
    const m = /(\d\d):(\d\d):(\d\d)\.(\d{3})/.exec(txt);
    if (m) {
      let d = (+m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000) - (Date.now() / 1000) % DAY;
      if (d > DAY / 2) d -= DAY; else if (d < -DAY / 2) d += DAY;
      if (Math.abs(d - wallOff) > 0.04) wallOff = d;
    }
  }
  lastTxt = txt;
}
const two = (n) => String(n).padStart(2, '0');
function hms(sec) { const s = ((Math.floor(sec) % DAY) + DAY) % DAY; return two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); }
const ms3 = (sec) => '.' + String(Math.floor((((sec % 1) + 1) % 1) * 1000)).padStart(3, '0');
const sealAt = (T) => Math.floor(CLOCK0 + T) + 1 - CLOCK0;      /* the block that closes after T */

/* ---------- palette (site tokens only) ---------- */
function derive(c) {
  const col = (x) => new THREE.Color(x), mix = (a, b, k) => col(a).lerp(col(b), k);
  return {
    accent: col(c.accent), ink: col(c.fg), fg3: col(c.fg3), surface: col(c.surface), line2: col(c.line2),
    axis: mix(c.line2, c.fg3, c.dark ? 0.35 : 0.42),
    tick: mix(c.line2, c.line, 0.15),
    tickMajor: mix(c.line2, c.fg3, c.dark ? 0.4 : 0.48),
    lane: mix(c.fg3, c.surface, c.dark ? 0.32 : 0.28),
    laneFut: mix(c.line, c.line2, 0.6),
    dust: mix(c.fg3, c.surface, c.dark ? 0.35 : 0.3),
    ledger: mix(c.line2, c.accent, c.dark ? 0.34 : 0.4),
    accentRec: mix(c.accent, c.surface, c.dark ? 0.5 : 0.48),
  };
}

/* ---------- lines ---------- */
function mat(role, w, o) {
  const m = new LineMaterial({ linewidth: w, transparent: true, depthTest: false, depthWrite: false, fog: true, dashed: !!(o.reveal || o.dash) });
  if (o.reveal) { m.dashSize = 1e6; m.gapSize = 1e7; }
  if (o.dash) { m.dashSize = o.dash[0]; m.gapSize = o.dash[1]; }
  m.resolution.set(W, H); lineMats.push(m);
  if (role) hooks.push(() => m.color.copy(PAL[role]));
  return m;
}
function mkLine(pts, role, w, o = {}) {
  let flat = pts.flat();
  if (flat.length === 6) {
    /* long lines in short pieces: a piece that crosses the camera plane is trimmed, and a long one would drift its reveal */
    const [ax, ay, az, bx, by, bz] = flat, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) / 0.5));
    flat = []; for (let i = 0; i <= n; i++) { const k = i / n; flat.push(lerp(ax, bx, k), lerp(ay, by, k), lerp(az, bz, k)); }
  }
  const g = new LineGeometry(); g.setPositions(flat);
  const l = new Line2(g, mat(role, w, o));
  if (o.reveal || o.dash) l.computeLineDistances();
  l.frustumCulled = false; l.renderOrder = o.ro ?? 1;
  (o.parent || scene).add(l); return l;
}
function mkSegs(arr, role, w, o = {}) {
  const g = new LineSegmentsGeometry(); g.setPositions(arr);
  const l = new LineSegments2(g, mat(role, w, o));
  l.frustumCulled = false; l.renderOrder = o.ro ?? 1;
  (o.parent || scene).add(l); return l;
}
function show(o, a) { o.visible = a > 0.004; o.material.opacity = a; }
const reveal = (l, len) => { l.material.dashSize = Math.max(1e-4, len); };

/* ---------- marks: ring nodes and square markers, crisp at any size ---------- */
const MVS = `
uniform float uPx, uViewH, uRef, uMinS, uMaxS, uPad;
varying vec2 vP; varying float vR; varying float vD;
void main(){
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float d = max(0.001, -mv.z);
  float px = uPx * clamp(uRef / d, uMinS, uMaxS);
  float q = px + 2.0 * uPad;
  float wpp = 2.0 * d / (projectionMatrix[1][1] * uViewH);
  mv.xy += position.xy * q * wpp;
  vP = position.xy * q; vR = px * 0.5; vD = d;
  gl_Position = projectionMatrix * mv;
}`;
const MFS = `
uniform vec3 uB, uF, uH;
uniform float uBW, uHalo, uHA, uFA, uOp, uShape, uRad, uCore, uSoft;
uniform vec2 uFog;
varying vec2 vP; varying float vR; varying float vD;
float sd(vec2 p, float r){
  if (uShape < 0.5) return length(p) - r;
  float rr = min(r, uRad); vec2 q = abs(p) - vec2(r) + rr;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rr;
}
void main(){
  float d = sd(vP, vR);
  float aa = max(fwidth(d), 0.0001) * 0.7;
  float inS = 1.0 - smoothstep(-aa, aa, d);
  float bw = min(uBW, vR * 0.55);
  float inF = 1.0 - smoothstep(-aa, aa, d + bw);
  float hm = uSoft > 0.5 ? exp(-max(d, 0.0) / max(uHalo * 0.45, 0.01)) : 1.0 - smoothstep(uHalo - aa, uHalo + aa, d);
  if (uHalo <= 0.0) hm = 0.0;
  vec3 c = uH; float a = hm * uHA;
  c = mix(c, uB, inS); a = mix(a, 1.0, inS);
  c = mix(c, uF, inF); a = mix(a, uFA, inF);
  if (uCore > 0.0) { float cm = 1.0 - smoothstep(-aa, aa, sd(vP, vR * uCore)); c = mix(c, uB, cm); a = mix(a, 1.0, cm); }
  a *= uOp * (1.0 - smoothstep(uFog.x, uFog.y, vD));
  if (a < 0.002) discard;
  gl_FragColor = vec4(c, a);
}`;
const QUAD = new THREE.PlaneGeometry(1, 1);
function mkMark(o) {
  const halo = o.halo || 0, col = () => ({ value: new THREE.Color() });
  const u = {
    uPx: { value: o.px }, uViewH: viewHU, uRef: { value: 12 }, uMinS: { value: o.minS ?? 0.5 }, uMaxS: { value: 1.18 },
    uPad: { value: halo * 2.6 + 2 }, uB: col(), uF: col(), uH: col(),
    uBW: { value: o.border ?? 2.5 }, uHalo: { value: halo }, uHA: { value: 0.12 }, uFA: { value: o.fA ?? 1 },
    uOp: { value: 1 }, uShape: { value: o.shape || 0 }, uRad: { value: 3.5 }, uCore: { value: o.core ?? 0 }, uSoft: { value: 0 }, uFog: fogU,
  };
  const mesh = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({ uniforms: u, vertexShader: MVS, fragmentShader: MFS, transparent: true, depthTest: false, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = o.ro ?? 10;
  hooks.push(() => {
    u.uB.value.copy(PAL[o.b || 'accent']); u.uF.value.copy(PAL[o.f || 'surface']); u.uH.value.copy(PAL[halo ? 'accent' : o.b || 'accent']);
    u.uHA.value = C.dark ? 0.22 : 0.13; u.uSoft.value = C.dark ? 1 : 0;
  });
  (o.parent || scene).add(mesh);
  return { mesh, u, px: o.px };
}
function mark(k, a, s = 1) { k.mesh.visible = a > 0.004; k.u.uOp.value = a; k.u.uPx.value = k.px * s; }

/* ---------- labels: HTML in the site fonts, placed by hand.
   flat / deep: [ax, ay, ox, oy, scale]: which point of the label sits on the anchor, and the offset in px. The two blend
   as the camera tips over. ---------- */
const pv = new V3();
function mkLabel(html, cls) {
  const el = document.createElement('div'); el.className = 'hm-l ' + cls; el.innerHTML = html; layer.appendChild(el);
  const l = { el, p: new V3(), flat: [0, 0.5, 0, 0, 1], deep: null, a: 0, w: 0, h: 0, k: null };
  LABELS.push(l); return l;
}
function placeLabels() {
  for (const l of LABELS) {
    const a = l.a < 0.01 ? 0 : l.a;
    const op = a.toFixed(3);
    if (l._op !== op) { l._op = op; l.el.style.opacity = op; l.el.style.visibility = a ? 'visible' : 'hidden'; }
    if (!a) continue;
    if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    pv.copy(l.p); pv.x *= sx(); pv.z *= sz(); pv.project(cam);
    const f = l.flat, d = l.deep || f, k = l.k ?? F.m, q = (i) => lerp(f[i], d[i], k), s = q(4);
    let x = (pv.x + 1) * 0.5 * W + q(2) - q(0) * l.w * s, y = (1 - pv.y) * 0.5 * H + q(3) - q(1) * l.h * s;
    if (l.keepIn) { x = clamp(x, 8, W - 8 - l.w * s); y = clamp(y, 8, H - 8 - l.h * s); }
    const tr = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (s === 1 ? '' : ' scale(' + s.toFixed(3) + ')');
    if (l._tr !== tr) { l._tr = tr; l.el.style.transform = tr; }
  }
}
const txt = (e, v) => { if (e._v !== v) { e._v = v; e.textContent = v; } };

const CSS = `
.hm-root{position:absolute;inset:0;overflow:hidden;pointer-events:none;
  --hm-ink:color-mix(in oklab,var(--accent) 64%,black);--hm-plate:color-mix(in srgb,var(--surface) 90%,transparent);}
:root[data-variant="eclipse"] .hm-root{--hm-ink:var(--accent);}
.hm-root>canvas{position:absolute;inset:0;}
.hm-layer{position:absolute;inset:0;}
.hm-l{position:absolute;top:0;left:0;white-space:nowrap;opacity:0;visibility:hidden;transform-origin:0 0;font-family:var(--f-mono);font-variant-numeric:tabular-nums;}
.hm-l svg{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round;}
.hm-tag{display:flex;align-items:center;gap:8px;padding:7px 11px 7px 9px;border:1px solid var(--line-2);border-radius:9px;background:var(--surface);
  font-size:12px;font-weight:500;line-height:1;letter-spacing:.08em;text-transform:uppercase;color:var(--fg);}
.hm-tag.g{color:var(--hm-ink);border-color:color-mix(in oklab,var(--accent) 45%,var(--line-2));}
.hm-tag.g i{width:9px;height:9px;border-radius:50%;border:2.5px solid var(--accent);box-sizing:border-box;}
.hm-clock{font-size:19px;line-height:1;letter-spacing:-.01em;color:var(--fg);padding:4px 5px;border-radius:6px;background:var(--hm-plate);}
.hm-clock i{font-style:normal;color:var(--hm-ink);}
.hm-lead{width:1px;background:color-mix(in oklab,var(--accent) 60%,var(--line-2));}
.hm-card{display:flex;align-items:center;gap:13px;padding:9px 18px 9px 9px;border:1px solid var(--line-2);border-radius:16px;background:var(--surface);
  box-shadow:0 1px 2px color-mix(in oklab,var(--fg) 5%,transparent),0 22px 44px -22px color-mix(in oklab,var(--fg) 42%,transparent);}
:root[data-variant="eclipse"] .hm-card{background:var(--surface-2);box-shadow:0 24px 48px -20px #000;}
.hm-ic{display:grid;place-items:center;width:50px;height:50px;border-radius:10px;background:var(--fg);color:var(--surface);}
.hm-l .hm-ic svg{width:28px;height:28px;stroke-width:1.15;}
.hm-cb{display:grid;gap:6px;}
.hm-cn{font-size:11.5px;font-weight:500;line-height:1;letter-spacing:.09em;text-transform:uppercase;color:var(--fg-2);}
.hm-ct{font-size:27px;line-height:1;letter-spacing:-.03em;color:var(--fg);}
.hm-ev{padding:4px 6px;border-radius:6px;background:var(--hm-plate);display:grid;gap:4px;}
.hm-n{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500;line-height:1;letter-spacing:.04em;text-transform:uppercase;color:var(--fg);}
.hm-n b{font-weight:500;color:var(--hm-ink);}
.hm-n svg{width:12px;height:12px;stroke-width:2.2;color:var(--hm-ink);}
.hm-t{font-size:14.5px;line-height:1;color:var(--fg);}
.hm-t i{font-style:normal;color:var(--hm-ink);}
.hm-ev.own .hm-t{color:var(--fg-2);}
.hm-q{padding:10px 16px;border-radius:999px;background:var(--fg);color:var(--surface);font:400 16px/1 var(--f-body);letter-spacing:-.005em;}
.hm-q.g{background:var(--accent);color:#fff;font-weight:500;}
:root[data-variant="eclipse"] .hm-q.g{color:var(--bg);}
.hm-gap{font-size:12px;line-height:1;color:var(--fg-2);padding:3px 5px;}
.hm-md .hm-n{font-size:10.5px;gap:5px;}
.hm-md .hm-t{font-size:12px;}
.hm-md .hm-clock{font-size:17px;}
.hm-md .hm-tag{font-size:11px;padding:6px 9px 6px 8px;}
.hm-md .hm-card{gap:10px;padding:7px 14px 7px 7px;}
.hm-md .hm-ic{width:42px;height:42px;}
.hm-md .hm-ct{font-size:22px;}
.hm-sm .hm-card{gap:8px;padding:6px 10px 6px 6px;border-radius:12px;}
.hm-sm .hm-ic{width:34px;height:34px;border-radius:7px;}
.hm-l.hm-card .hm-ic svg{flex:none;}
.hm-sm .hm-ic svg{width:20px;height:20px;}
.hm-sm .hm-cn{font-size:9px;}
.hm-sm .hm-cb{gap:4px;}
.hm-sm .hm-ct{font-size:17px;}
.hm-sm .hm-gap{font-size:11px;}
.hm-sm .hm-tag{font-size:9px;letter-spacing:.03em;padding:5px 5px;border-radius:6px;gap:4px;}
.hm-sm .hm-tag svg{display:none;}
.hm-sm .hm-tag.g i{width:7px;height:7px;border-width:2px;}
.hm-sm .hm-clock{font-size:12px;padding:3px 2px;letter-spacing:-.02em;}
.hm-sm .hm-clock.g{font-size:14px;}
.hm-sm .hm-n{font-size:10px;letter-spacing:.03em;gap:4px;}
.hm-sm .hm-t{font-size:12px;}
.hm-sm .hm-ev{padding:3px 4px;}
.hm-sm .hm-q{font-size:14px;padding:8px 13px;}
`;

/* =====================================================================================
   BUILD
   ===================================================================================== */
const P = [];          /* every system: the four named ones, then the ones that join */
const PAST = 46;       /* how far back a timeline is drawn */

/* disorder: where each system drifts before Clockchain. p: its place around the present; turn: which way its timeline
   runs (yaw, pitch, roll in degrees). ask: the two poses of the question, side by side and nearly level */
const DRIFT = {
  wide: [
    { p: [-4.5, 1.05, -0.6], turn: [-52, 13, 20] },
    { p: [-1.75, -0.55, 1.5], turn: [-118, -9, 50] },
    { p: [1.5, 1.95, -2.6], turn: [38, -16, -30] },
    { p: [4.3, -0.75, 0.4], turn: [98, 12, 10] } ],
  phone: [
    { p: [-1.05, 1.95, -0.8], turn: [-52, 13, 20] },
    { p: [0.95, 1.4, 0.4], turn: [-118, -9, 50] },
    { p: [-0.95, 0.05, -0.6], turn: [38, -16, -30] },
    { p: [1.0, -2.1, 0.6], turn: [98, 12, 10] } ],
};
const ASK = {
  wide: [{ p: [2.0, 1.0, -0.2], turn: [-80, 3, 40] }, { p: [2.35, -1.05, 0.3], turn: [-101, -3, 55] }],
  phone: [{ p: [1.15, 1.2, -0.2], turn: [-80, 3, 40] }, { p: [1.15, -1.2, 0.3], turn: [-100, -3, 55] }],
};
/* the systems that join later are already out there, far off and faint */
const FAR = [
  { p: [-7.6, 2.9, -8], turn: [70, 24, 0] }, { p: [-2.6, -3.3, -7], turn: [-64, -8, 0] }, { p: [0.2, 3.9, -12], turn: [-100, 20, 0] },
  { p: [2.9, -2.7, -9], turn: [118, -14, 0] }, { p: [7.8, 2.7, -10], turn: [-40, -20, 0] }, { p: [8.6, -2.4, -6], turn: [62, 15, 0] } ];
const eul = new THREE.Euler(0, 0, 0, 'YXZ'), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), ONE = new THREE.Quaternion();
const quat = (q, y, x, z) => q.setFromEuler(eul.set(RAD(x), RAD(y), RAD(z)));
const lockT = (i) => ST.line.s + 0.62 + [0.22, 0.05, 0.12, 0.3, 0.36, 0.32, 0.4, 0.34, 0.42, 0.38][i];              /* the wave reaches the near ones first */
const locked = (i) => ramp(F.T, lockT(i), lockT(i) + 1.15);
/* place and turn system i for this moment: adrift, then (two of them) side by side for the question, then in line */
function placeSystem(e) {
  const { i, g } = e, T = F.T, k = locked(i);
  if (k >= 1) { g.scale.z = 1; g.position.set(e.x, 0, F.z); g.quaternion.copy(ONE); return; }
  const D = i > 3 ? FAR[i - 4] : (SM ? DRIFT.phone : DRIFT.wide)[i], A = (SM ? ASK.phone : ASK.wide)[i], fit = SM ? (i > 3 ? 0.42 : 1) : clamp(W / H / 2.55, 0.62, 1);
  const a = A ? eio(ramp(T, ST.question.s - 0.35, ST.question.s + 1.2)) : 0, c = 1 - 0.75 * a;
  const x = D.p[0] * fit + 0.12 * c * Math.sin(T * 0.6 + i * 1.9), y = D.p[1] + 0.13 * c * Math.sin(T * 0.85 + i * 2.3);
  const z = D.p[2] - 7 * (1 - (e.named ? eout(ramp(T, e.at - 0.1, e.at + 1)) : 1));             /* each comes in from the distance */
  quat(qA, D.turn[0] + 5 * Math.sin(T * 0.42 + i), D.turn[1] + 3 * Math.sin(T * 0.55 + i * 2), D.turn[2] + T * 4);
  g.position.set(x, y, z);
  if (a > 0) { g.position.lerp(pv.set(A.p[0] * fit, A.p[1] + 0.05 * Math.sin(T * 0.8 + i * 3), A.p[2]), a); qA.slerp(quat(qB, ...A.turn), a); }
  else if (i === 2 || i === 3) { const o = eio(ramp(T, ST.question.s - 0.35, ST.question.s + 1.2)); g.position.x += o * (i === 2 ? 0.4 : 2.8) * fit; g.position.y += o * (i === 2 ? 0.9 : -0.6); g.position.z -= o * 3.5; }
  /* into line: the turn runs a touch past and settles, so it lands with a click. (A phone is narrow: the two lines of the
     question are drawn shorter there, so both events stay in view) */
  const m = eio(k); g.scale.z = lerp(lerp(1, SM ? 0.56 : W < 760 ? 0.72 : 1, a), 1, m);
  const q = 1 - Math.pow(1 - k, 3) * Math.cos(k * 5.2);
  g.position.lerp(pv.set(e.x, 0, 0), m); g.position.z += F.z;
  g.quaternion.copy(qA).slerp(ONE, clamp(q, 0, 1.06));
}
/* a point on a system's own timeline, t seconds of the story, in scene space */
const onLane = (e, t, out) => out.set(0, 0, (F.T - t) * e.g.scale.z).applyQuaternion(e.g.quaternion).add(e.g.position);

function buildSystems() {
  const all = SYS.map((s) => ({ ...s, named: true })).concat(MORE.map((x, i) => ({ x, at: ST.world.s + 0.5 + i * 0.16 })));
  all.forEach((s, i) => {
    const g = new THREE.Group(); scene.add(g);
    const role = s.named ? 'ink' : 'fg3', lr = s.named ? 'lane' : 'line2';
    const e = { ...s, i, g };
    e.stem = mkLine([[0, 0, 0], [0, HEAD, 0]], lr, 1, { parent: g, ro: 5 });
    e.head = mkMark({ shape: 1, px: s.named ? 17 : 13, border: 2, b: role, core: 0.42, parent: g, ro: 12 });
    e.lane = mkLine([[0, 0, 0], [0, 0, PAST]], lr, s.named ? 1.35 : 1.1, { reveal: true, parent: g });
    e.fut = mkLine([[0, 0, 0], [0, 0, -14]], 'laneFut', 1, { parent: g });
    P.push(e);
    if (s.named) {
      /* its own clock: ticks out of step with everyone else's, crossed so they show from any side. And its own traffic */
      const f = ((s.off % 1) + 1) % 1, tk = [], ev = []; let t = -30 + i * 0.37, n = i * 7;
      for (let k = -30; k < 15; k++) { const z = zT(k - f); tk.push(-0.09, 0, z, 0.09, 0, z, 0, -0.09, z, 0, 0.09, z); }
      e.evT = [];
      while (t < 14) { ev.push(0, 0, zT(t), 0, 0, zT(t + 0.002)); e.evT.push(t); t += [0.34, 0.9, 0.22, 0.61, 1.25, 0.28, 0.47, 0.75][n++ % 8]; }
      e.own = new THREE.Group(); g.add(e.own);
      e.ticks = mkSegs(tk, 'tickMajor', 1.1, { parent: e.own }); e.dots = mkSegs(ev, 'ink', 6.5, { parent: e.own, ro: 4 });
      e.tag = mkLabel(svg(s.icon) + s.name, 'hm-tag');
      e.card = mkLabel('<span class="hm-ic">' + svg(s.icon) + '</span><span class="hm-cb"><span class="hm-cn">' + s.name + '</span><span class="hm-ct"></span></span>', 'hm-card');
      e.ct = e.card.el.querySelector('.hm-ct'); e.card.k = 0; e.card.keepIn = true;
      e.f = f;
    }
    ACT.push(() => {
      const T = F.T, far = !s.named && T < ST.log.s, quiet = named(i), k = locked(i), up = HEAD * F.m * eio(k);
      const a = far ? 0.55 * ramp(T, 0, 0.9) * (1 - 0.6 * win(T, ST.question.s, ST.line.s + 1, 0.7, 0.5)) * (1 - ramp(T, ST.line.s + 1.7, SETTLE() - 0.1)) : ramp(T, s.at, s.at + 0.4);
      placeSystem(e);
      e.head.mesh.position.y = up; e.stem.scale.y = Math.max(1e-3, up / HEAD);
      const vis = a * quiet * (s.named ? 1 : 0.9);
      mark(e.head, vis, far ? 0.8 : 0.4 + 0.6 * backOut(ramp(T, s.at, s.at + 0.45)));
      show(e.stem, vis * F.m * k);
      reveal(e.lane, s.named ? PAST * ramp(T, s.at - 0.1, s.at + 1.3) : PAST);
      show(e.lane, (s.named ? ramp(T, s.at - 0.15, s.at + 0.1) : a) * lerp(quiet, 1, 0.35));
      show(e.fut, vis * F.m * 0.9);
      if (!s.named) return;
      const own = ramp(T, s.at + 0.2, s.at + 0.9) * (1 - ramp(k, 0.1, 0.8)) * quiet;
      e.own.position.z = T;
      e.ticks.geometry.instanceCount = 2 * clamp(Math.floor(T + e.f) + 31, 0, 45); show(e.ticks, own);
      let n = 0; while (n < e.evT.length && e.evT[n] <= T) n++;
      e.dots.geometry.instanceCount = n; show(e.dots, own * 0.8);
      /* the card: name and clock. It gives way to the small tag as the system falls into line */
      const spot = eio(win(T, 4.8, ST.question.s + 0.1, 0.5, 0.4)), side = i < 2 ? eio(ramp(T, ST.question.s, ST.question.s + 1.2)) : 0;
      onLane(e, T, e.card.p);
      pv.copy(e.card.p); pv.x *= sx(); pv.z *= sz(); const d = pv.distanceTo(cam.position);
      const size = clamp(Math.pow((SM ? 14 : 11) / d, 0.9), 0.66, 1.2) * (1 + 0.1 * spot) * lerp(1, 0.7, ramp(k, 0, 0.5)), S = SM ? 0 : side;
      const under = i === 1 || i === 2;                       /* on the side its own line does not run through */
      e.card.flat = [lerp(0.5, 0, S), lerp(under ? 0 : 1, 0.5, S), lerp(0, 20, S), lerp(under ? 16 : -16, 0, S), size];
      e.card.a = ramp(T, s.at + 0.1, s.at + 0.5) * (i > 1 ? 1 - ramp(T, ST.question.s - 0.1, ST.question.s + 0.4) : 1 - ramp(k, 0.05, 0.45));
      const zi = String(100 - Math.round(d * 2)); if (e.card._z !== zi) { e.card._z = zi; e.card.el.style.zIndex = zi; }
      txt(e.ct, hms(CLOCK0 + T + s.off));
      e.tag.p.set(e.x, up, F.z);
      e.tag.a = ramp(k, 0.75, 1) * tip() * (1 - F.end);
    });
  });
}
/* fine dust, so the space around the drifting systems has depth */
function buildDust() {
  const arr = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) { const x = (rnd() - 0.5) * 30, y = (rnd() - 0.5) * 11, z = 8 - rnd() * 48; arr.push(x, y, z, x, y, z - 0.01); }
  const d = mkSegs(arr, 'dust', 2.2, { ro: 0 });
  ACT.push(() => show(d, ramp(F.T, 0, 0.8) * (1 - ramp(F.T, ST.line.s + 0.6, ST.line.s + 2.2)) * 0.75));
}
/* labels step out while the camera changes its point of view, and come back in their new places */
const SETTLE = () => ST.line.s + 2.75;
const tip = () => 1 - Math.max(win(F.T, ST.world.s + 0.1, ST.world.s + 2.35, 0.4, 0.45), win(F.T, SETTLE() + 0.05, SETTLE() + 1.95, 0.35, 0.35));
/* while the question is asked, the two systems it is not about step back */
function named(i) {
  if (i !== 2 && i !== 3) return 1;
  return 1 - 0.8 * win(F.T, ST.question.s, ST.line.s + 1.1, 0.7, 0.5);
}

/* the question: two events, each stamped by its own clock, and no way to put them in order */
function buildQuestion() {
  const q = ST.question.s, out = ST.line.s;
  const ev = [{ p: 0, T: q + 0.7, noun: 'Payment', d: 1 }, { p: 1, T: q + 1.35, noun: 'Agreement', d: -1 }].map((o) => {
    const g = P[o.p].g;
    const m = mkMark({ px: 19, border: 3, b: 'ink', ro: 13, parent: g });
    const span = mkLine([[0, 0, -1], [0, 0, 1]], 'ink', 2, { dash: [0.09, 0.09], ro: 3, parent: g });
    const c = 0.13, caps = mkSegs([-1, 1].flatMap((z) => [-c, 0, z, c, 0, z, 0, -c, z, 0, c, z]), 'ink', 2, { ro: 3, parent: g });
    const l = mkLabel('<span class="hm-n">' + o.noun + '</span><span class="hm-t"></span>', 'hm-ev own');
    l.tEl = l.el.querySelector('.hm-t'); l.keepIn = true; l.k = 0; l.el.style.zIndex = 101;
    return { ...o, m, span, caps, l };
  });
  const mid = ((ev[0].T + ev[1].T) / 2) - 0.15, ask = q + 1.9;
  const pill = mkLabel('Which came first?', 'hm-q'); pill.keepIn = true; pill.k = 0; pill.el.style.zIndex = 102;
  const gap = mkLabel(Math.round(SYS[0].off - SYS[1].off) + ' s apart', 'hm-gap'); gap.k = 0; gap.keepIn = true;
  ACT.push(() => {
    const T = F.T, off = 1 - ramp(T, out - 0.1, out + 0.45);
    /* each could sit anywhere in its span, so the two keep trading places */
    const amp = eio(ramp(T, ask - 0.1, ask + 0.7)) * 0.95, ph = (T - ask) * 2.5;
    ev.forEach((e) => {
      const on = ramp(T, e.T, e.T + 0.35), base = lerp(e.T, mid, amp / 0.95), t = base + e.d * amp * Math.sin(ph);
      e.m.mesh.position.set(0, 0, T - t); mark(e.m, on * off, 0.35 + 0.65 * backOut(on));
      const sp = ramp(T, ask, ask + 0.5) * off * 0.8;
      [e.span, e.caps].forEach((s) => { s.position.z = T - mid; s.scale.z = Math.max(0.01, amp + 0.16); show(s, sp); });
      onLane(P[e.p], t, e.l.p); e.l.a = ramp(T, e.T + 0.1, e.T + 0.4) * off;
      e.l.flat = (e.p === 0) !== SM ? [0.5, 1, 0, -17, 1] : [0.5, 0, 0, 17, 1];      /* on a phone, on the inside: the cards sit outside */
      txt(e.l.tEl, hms(CLOCK0 + e.T + SYS[e.p].off));
    });
    onLane(P[0], mid, pill.p); onLane(P[1], mid, gap.p); pill.p.lerp(gap.p, 0.5);
    pill.flat = [0.5, 0.5, 0, SM ? -9 : 0, SM ? 1 : 1.2];
    pill.a = ramp(T, ask + 0.1, ask + 0.5) * off;
    if (SM) gap.p.copy(pill.p); else gap.p.copy(P[0].g.position).lerp(P[1].g.position, 0.5);
    gap.flat = SM ? [0.5, 0.5, 0, 18, 1] : [0, 0.5, 34, 0, 1]; gap.a = ramp(T, ask - 0.5, ask - 0.1) * off;
  });
}

/* the Clockchain line: real time, a tick every second, a block closed every second */
function buildLine() {
  const t0 = ST.line.s + 0.1, tl = ST.line.s + 3.0;
  const axis = mkLine([[0, 0, zT(TA0)], [0, 0, zT(TA1)]], 'axis', 1, { reveal: true });
  const trail = mkLine([[0, 0, zT(TA0)], [0, 0, zT(TA1)]], 'accent', 2.4, { reveal: true, ro: 4 });
  const beat = new THREE.Group(); scene.add(beat);        /* everything that sits on whole seconds of the live clock */
  const mi = [], ma = [], bl = [];
  for (let k = TA0; k < TA1; k++) {
    ma.push(-0.15, 0, zT(k), 0.15, 0, zT(k)); bl.push(-X, 0, zT(k), X, 0, zT(k));
    for (let j = 1; j < 4; j++) mi.push(-0.06, 0, zT(k + j / 4), 0.06, 0, zT(k + j / 4));
  }
  const ticks = mkSegs(ma, 'tickMajor', 1.1, { parent: beat }), minor = mkSegs(mi, 'tick', 1, { parent: beat });
  const blocks = mkSegs(bl, 'ledger', 1.2, { parent: beat, ro: 2 });
  const rails = [-X, X].map((x) => mkLine([[x, 0, zT(TA0)], [x, 0, zT(TA1)]], 'ledger', 1.2, { parent: beat, reveal: true, ro: 2 }));
  const quad = () => { const m = new THREE.Mesh(QUAD, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: true }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 0; m.frustumCulled = false; hooks.push(() => m.material.color.copy(PAL.accent)); scene.add(m); return m; };
  const fill = quad(), flash = quad();
  const cur = mkMark({ px: 20, border: 2.8, halo: 6, ro: 15, minS: 0.7 }), pulse = mkMark({ px: 20, border: 1.5, fA: 0, ro: 11, minS: 0.7 });
  const tag = mkLabel('<i></i>Clockchain', 'hm-tag g'), clk = mkLabel('<span></span><i></i>', 'hm-clock g');
  const cs = clk.el.querySelector('span'), cm = clk.el.querySelector('i');
  const waves = [0, 1].map(() => mkLine(Array.from({ length: 97 }, (_, i) => { const b = (i / 96) * Math.PI * 2; return [Math.cos(b), 0, Math.sin(b)]; }), 'accent', 3, { ro: 3 }));
  const lead = mkLabel('', 'hm-lead');
  LINE.tag = tag; LINE.clk = clk;
  ACT.push(() => {
    const T = F.T, u = eout(ramp(T, t0, t0 + 0.75)), now = CLOCK0 + T, fr = ((CLOCK0 % 1) + 1) % 1;
    const len = (T - TA0) * u;
    beat.position.z = fr;                                 /* whole seconds land on whole seconds */
    reveal(trail, len); show(trail, u > 0 ? 1 : 0);
    reveal(axis, len + 60 * ramp(T, t0 + 0.55, t0 + 1.5)); show(axis, u > 0 ? 1 : 0);
    const ta = ramp(T, t0 + 0.5, t0 + 1.2);
    show(ticks, ta); show(minor, ta * 0.9);
    /* the ledger: blocks up to the last whole second. A new one lights up as it closes */
    const la = ramp(T, tl, tl + 0.5), sealed = Math.floor(now) - CLOCK0, n = Math.round(sealed + fr) - TA0, since = T - sealed;
    blocks.geometry.instanceCount = Math.max(0, n + 1); show(blocks, la);
    rails.forEach((r) => { reveal(r, n); show(r, la); });
    const L = Math.max(0.01, sealed - (TA0 - fr));
    fill.scale.set(2 * X, L, 1); fill.position.set(0, 0, zT(sealed - L / 2)); fill.visible = la > 0; fill.material.opacity = la * (C.dark ? 0.1 : 0.08);
    flash.scale.set(2 * X, 1, 1); flash.position.set(0, 0, zT(sealed - 0.5)); flash.material.opacity = la * 0.42 * Math.pow(1 - since, 2); flash.visible = la > 0;
    /* the wave that runs out from the line and puts everything in order */
    waves.forEach((v, j) => {
      const w = ramp(T, t0 + 0.42 + j * 0.2, t0 + 2.1 + j * 0.2); v.visible = w > 0 && w < 1; if (!v.visible) return;
      const r = lerp(0.2, 11, eout(w)); v.position.set(0, 0, zT(t0 + 0.42)); v.scale.set(r / sx(), 1, r / sz());
      v.material.color.copy(PAL.surface).lerp(PAL.accent, Math.pow(1 - w, 1.4) * (j ? 0.45 : 0.9));      /* by colour, not opacity: see-through joints show as beads */
      v.material.linewidth = lerp(4, 1.2, w);
    });
    const a = ramp(T, t0 + 0.4, t0 + 0.7);
    cur.mesh.position.set(0, 0, F.z); pulse.mesh.position.copy(cur.mesh.position);
    mark(cur, a, 0.4 + 0.6 * backOut(ramp(T, t0 + 0.4, t0 + 0.9)));
    const f = ((now % 1) + 1) % 1;
    mark(pulse, a * Math.pow(1 - f, 2) * 0.6, 1 + 1.5 * eout(f));
    tag.p.set(0, 0, F.z); clk.p.copy(tag.p);
    tag.a = clk.a = ramp(T, t0 + 0.9, t0 + 1.3) * tip();
    /* once the view has depth the name stands over the present on a thin lead, taller for the closing view */
    const h = Math.round(lerp(SM ? 92 : 128, SM ? 58 : W < 900 ? 62 : 92, F.end));
    lead.p.copy(tag.p); lead.a = tag.a * ramp(F.m, 0.6, 0.9);
    if (lead._h !== h) { lead._h = h; lead.el.style.height = (h - 12) + 'px'; lead.w = 0; }
    lead.deep = [0.5, 1, 0, -12, 1]; clk.deep = [0.5, 1, 0, -h, 1]; tag.deep = [0.5, 1, 0, -h - (SM ? 21 : 29), 1];
    txt(cs, hms(now)); txt(cm, ms3(now));
  });
}
const LINE = {};

/* logging: the event happens on the system's lane, crosses to the line and lands as a green ring with its time */
function buildLogs() {
  const RING = Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [Math.cos(a), 0, Math.sin(a)]; });
  const list = LOGS.map((l, i) => ({ ...l, big: true, n: i + 1 }));
  /* the answer to the question, once both have landed */
  const ans = mkLabel('Payment came first', 'hm-q g'); ans.keepIn = true;
  const done = LOGS[1].T + 1.25;
  ACT.push(() => {
    ans.p.set(SM ? 0 : (SYS[0].x + SYS[1].x) / 2, 0, zT(SM ? (LOGS[0].T + LOGS[1].T) / 2 : LOGS[0].T));
    ans.flat = SM ? [1, 0.5, -23, 0, 1] : [0, 0.5, 12, 0, 1];
    ans.a = ramp(F.T, done, done + 0.35) * (1 - ramp(F.T, ST.world.s - 0.1, ST.world.s + 0.35));
  });
  let t = ST.world.s + 0.9;
  for (let i = 0; t < TOTAL - 1.1; i++) { list.push({ T: t, p: ORDER[i % ORDER.length] }); t += GAPS[i % GAPS.length]; }
  list.forEach((o) => {
    const e = P[o.p], g = new THREE.Group(); g.position.z = zT(o.T); scene.add(g);
    const N = 32, lift = 0.35 + 0.24 * Math.abs(e.x), pts = [];
    for (let i = 0; i <= N; i++) { const s = i / N; pts.push([e.x * (1 - s), lift * 4 * s * (1 - s), 0]); }
    /* lengths depend on how far the view has tipped (the arc rises with it), so the reveal goes by share of the points */
    const arc = mkLine(pts, null, 1.8, { parent: g, ro: 6 });
    const src = mkMark({ px: o.big ? 13 : 9, border: 2.2, b: e.named ? 'ink' : 'fg3', parent: g, ro: 9 }); src.mesh.position.x = e.x;
    const dot = mkMark({ px: 9, border: 5, f: 'accent', halo: 5, parent: g, ro: 14, minS: 0.7 });
    const ring = mkMark({ px: o.big ? 17 : 13.5, border: 2.6, halo: o.big ? 5 : 3.5, parent: g, ro: 13 });
    const rip = mkLine(RING, 'accent', 1.3, { parent: g, ro: 3 });
    let l = null;
    if (o.big) {
      l = mkLabel('<span class="hm-n"><b>' + o.n + '</b>' + o.noun + svg('check') + '</span><span class="hm-t"><span></span><i></i></span>', 'hm-ev');
      l.ck = l.el.querySelector('svg');
      l.hs = l.el.querySelector('.hm-t span'); l.ms = l.el.querySelector('.hm-t i');
    }
    const go = o.T + (o.big ? 0.28 : 0.1), land = go + (o.big ? 0.62 : 0.5);
    ACT.push(() => {
      const T = F.T; g.visible = T >= o.T; if (!g.visible) { if (l) l.a = 0; return; }
      const near = lerp(1, ramp(cam.position.z - g.position.z * sz(), 3.2, 6), F.m * (1 - F.end));   /* thin out what slides past the camera */
      const on = ramp(T, o.T, o.T + 0.3), u = sine(ramp(T, go, land)), k = ramp(T, land + 0.2, land + 1.2);
      mark(src, on * near * lerp(1, 0.55, k), 0.4 + 0.6 * backOut(on));
      arc.scale.y = Math.max(1e-3, F.m);
      arc.geometry.instanceCount = Math.ceil(N * u); arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); arc.material.linewidth = lerp(1.8, 1.1, k);
      show(arc, (u > 0 ? 1 : 0) * near * lerp(1, 0.7, k * F.m) * (o.big ? 1 - F.end : 1));
      dot.mesh.position.set(e.x * (1 - u), lift * 4 * u * (1 - u) * F.m, 0);
      mark(dot, win(T, go - 0.05, land + 0.12, 0.1, 0.15));
      const r = ramp(T, land - 0.06, land + 0.32);
      mark(ring, r * near, 0.35 + 0.65 * backOut(r));
      const w = ramp(T, land, land + 1); rip.visible = w > 0 && w < 1;
      if (rip.visible) { const s = lerp(0.1, o.big ? 0.7 : 0.45, eout(w)); rip.scale.set(s / sx(), 1, s / sz()); rip.material.opacity = (1 - w) * 0.8 * near; }
      if (!l) return;
      l.p.set(0, 0, g.position.z);
      /* away from the lane it came from, so nothing crosses the text */
      l.flat = SM ? (e.x < 0 ? [0, 0.5, 20, 0, 1] : [1, 0.5, -20, 0, 1])
        : sz() < 1 ? (o.n % 2 ? [0, 0, -8, 24, 1] : o.n === 2 ? [0, 1, 3, -24, 1] : [0, 1, -14, -24, 1])
          : (e.x < 0 ? [0.5, 0, 0, 24, 1] : [0.5, 1, 0, -24, 1]);
      l.a = ramp(T, land, land + 0.3) * (1 - ramp(T, ST.world.s + 0.2, ST.world.s + 0.8));
      const sl = sealAt(land); l.ck.style.opacity = ramp(T, sl, sl + 0.25).toFixed(2);
      if (l._rev !== stampRev) { l._rev = stampRev; l.hs.textContent = hms(CLOCK0 + o.T); l.ms.textContent = ms3(CLOCK0 + o.T); }
    });
  });
}

/* =====================================================================================
   CAMERA: it rides the present. flat = straight down; on a wide stage time runs left to right, on a phone upward
   ===================================================================================== */
function pose(name) {
  const flatD = (units) => units / (2 * Math.tan(RAD(cam.fov / 2)));
  const need = (w) => w / (2 * Math.tan(RAD(cam.fov / 2)) * (W / H));       /* distance that shows w units across */
  const flat = (o) => ({ y: 0, el: 89.6, az: SM ? 0 : 90, fn: 4, ff: 8, ...o });
  const asp = W / H;
  if (SM) {
    const d = need(WIDE), up = 0.13 * WIDE * H / W;   /* the present sits a little above the middle, its past below it */
    if (name === 'open') return { x: 0, y: 0.35, zo: 0, dist: need(4.7), el: 7, az: lerp(-13, 9, ramp(F.T, 0, ST.line.s)), fn: 0.85, ff: 2.6 };
    if (name === 'ask') return { x: 0, y: 0, zo: 0, dist: need(4.3), el: 6, az: -5, fn: 0.85, ff: 2.4 };
    if (name === 'line') return flat({ x: 0, zo: up, dist: d });
    if (name === 'world') return { x: 0, y: 0.35, zo: -1.2, dist: Math.max(12, need(6)), el: 25, az: 8, fn: 0.9, ff: 3 };
    return { x: 0.6, y: 0, zo: 4.6, dist: Math.max(25, need(12)), el: 44, az: 22, fn: 1.35, ff: 2.3 };
  }
  /* the present sits right of the middle, with room for its labels; narrower stages keep it a little further left */
  const d = flatD(TALL), zo = (nowAt() - 0.5) * TALL * asp;
  if (name === 'open') return { x: 0, y: 0.1, zo: 0, dist: 11.4, el: 9, az: lerp(-20, 8, ramp(F.T, 0, ST.line.s)), fn: 0.85, ff: 2.7 };
  if (name === 'ask') return { x: W < 760 ? 0.85 : 0.75 * clamp(asp / 2.55, 0.62, 1), y: 0, zo: 0, dist: 8.6, el: 7, az: -9, fn: 0.85, ff: 2.6 };
  if (name === 'line') return flat({ x: 0, zo, dist: d });
  if (name === 'world') return { x: 0, y: 0.45, zo: -0.6, dist: Math.max(10.5, need(11)), el: 17, az: 14, fn: 0.95, ff: 2.9 };
  return { x: 0, y: 0, zo: 7.2, dist: Math.max(20, need(25)), el: 33, az: 56, fn: 1.5, ff: 2.6 };
}
function camera() {
  const T = F.T, keys = [['ask', ST.question.s - 0.35, 1.7], ['world', ST.line.s - 0.15, 1.6], ['line', SETTLE(), 2.0], ['world', ST.world.s, 2.6], ['end', ST.end.s - 0.4, 2.8]];
  let p = pose('open');
  for (const [n, t, d] of keys) {
    const u = ramp(T, t, t + d); if (u <= 0) break;
    const q = pose(n), e = eio(u); for (const k in p) p[k] = lerp(p[k], q[k], e);
  }
  const az = RAD(p.az + F.m * 1.6 * Math.sin((T - ST.world.s) * 0.3)), el = RAD(p.el), z = F.z * sz() + p.zo;
  cam.position.set(p.x + p.dist * Math.sin(az) * Math.cos(el), p.y + p.dist * Math.sin(el), z + p.dist * Math.cos(az) * Math.cos(el));
  cam.lookAt(p.x, p.y, z); cam.updateMatrixWorld();
  fogU.value.set(p.dist * p.fn, p.dist * p.ff); scene.fog.near = fogU.value.x; scene.fog.far = fogU.value.y;
}

/* where the names and clocks sit: one column beside the present, so the times line up and are easy to compare */
function layout() {
  const tags = P.filter((e) => e.named);
  const w = Math.max(LINE.tag.el.offsetWidth, ...tags.map((e) => e.tag.el.offsetWidth));
  tags.forEach((e) => {
    e.tag.flat = SM ? [0.5, 1, 0, -14, 1] : [0, 0.5, 20, 0, 1];
    e.tag.deep = [0.5, 1, 0, !SM && W < 900 && Math.abs(e.x) > 2 ? -44 : -15, SM ? 1 : 0.94];
  });
  LINE.tag.flat = SM ? [0.5, 1, 0, -58, 1] : [0, 0.5, 20, 0, 1];
  LINE.clk.flat = SM ? [0.5, 1, 0, -38, 1] : [0, 0.5, 20 + w + 12, 0, 1];
}

/* =====================================================================================
   CONTRACT (see agents/player.js)
   ===================================================================================== */
export default {
  async init(ctx) {
    C = ctx.colors; W = Math.max(1, ctx.w); H = Math.max(1, ctx.h); SM = W < 560;
    let acc = 0; ctx.story.steps.forEach((s) => { ST[s.id] = { s: acc, d: s.dur }; acc += s.dur; }); TOTAL = acc;
    if (!document.getElementById('hm-style')) { const st = document.createElement('style'); st.id = 'hm-style'; st.textContent = CSS; document.head.appendChild(st); }
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.outputColorSpace = THREE.LinearSRGBColorSpace;
    R.setPixelRatio(Math.min(2, ctx.dpr || 1)); R.setClearColor(0x000000, 0);
    root = document.createElement('div'); root.className = 'hm-root';
    layer = document.createElement('div'); layer.className = 'hm-layer';
    root.append(R.domElement, layer); ctx.host.appendChild(root);
    scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 100, 200);
    cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 400);
    if (document.fonts && document.fonts.ready) { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]); }
    buildDust(); buildSystems(); buildQuestion(); buildLine(); buildLogs();
    this.theme(C); this.resize(W, H);
  },
  frame(s) {
    const T = s.t;
    readLiveClock();
    /* the line runs on the live time, picked up at the start of every loop. Once the line is on screen its time is settled:
       a pause, or a correction of the live clock, never changes a timestamp that has been logged */
    if (s.playing) played = true;
    if (!clockSet || (s.playing && T < ST.line.s && apart(wall(), CLOCK0 + T) > 0.25)) { CLOCK0 = wall() - T; clockSet = true; stampRev++; }
    if (!played && (stampRev === 1 || apart(wall(), CLOCK0 + T) > 6)) {
      /* a still picture: on the live time to the second, at a moment when the last event has just been sealed */
      CLOCK0 = Math.floor(wall() - T) + 0.8; stampRev++;
    }
    F.T = T; F.z = zT(T);
    F.m = T < ST.log.s + 1 ? 1 - eio(ramp(T, SETTLE(), SETTLE() + 2)) : eio(ramp(T, ST.world.s, ST.world.s + 2.4)); F.end = eio(ramp(T, ST.end.s - 0.4, ST.end.s + 1.8));
    camera();
    for (const f of ACT) f();
    placeLabels();
    const ga = Math.min(ramp(T, 0, 0.4), 1 - ramp(T, TOTAL - 0.5, TOTAL)).toFixed(3);
    if (root._ga !== ga) { root._ga = ga; root.style.opacity = ga; }
    R.render(scene, cam);
  },
  resize(w, h) {
    W = Math.max(1, w); H = Math.max(1, h); SM = W < 560;
    root.classList.toggle('hm-sm', SM); root.classList.toggle('hm-md', !SM && W < 860);
    scene.scale.set(sx(), 1, sz());
    R.setSize(W, H, false); viewHU.value = H;
    cam.aspect = W / H; cam.updateProjectionMatrix();
    lineMats.forEach((m) => m.resolution.set(W, H));
    LABELS.forEach((l) => { l.w = 0; });
    layout();
  },
  theme(colors) { C = colors; PAL = derive(colors); hooks.forEach((f) => f()); scene.fog.color.copy(PAL.surface); }
};
