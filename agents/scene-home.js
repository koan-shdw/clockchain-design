/* HOMEPAGE TIMELINE (scene for agents/player.js, story in agents/story-home.js).
   What it says: things happen on many systems, each with its own clock, so nobody can prove which came first. Clockchain is
   one clock that everyone shares and anyone can check: put everything on it and the order is proven.
   One unbroken shot. One thing happens at a time, words appear where the eye already is, and the question that is asked
   is answered by the same four events:
     clocks    four systems arrive on the four things Jeff's sentence names, each running its own way by its own clock, and each
               does its one thing: a payment, an agreement, an AI interaction, a decision. You watch them happen, in that order.
               One clock is badly out: it turns red. The camera stands still, so what has happened stays where it happened
     question  which came first? Each is stamped by its own clock, so by their clocks the order comes out scrambled: big numbers
     line      the Clockchain line comes through the middle of the four, and says what it is. One pulse, and every system
               straightens up beside it and every clock comes right. Then the four cross onto the line in the order they
               happened, 1 to 4, and the next block seals them: each ring fills in. The question has its answer
     log       the camera lets go and follows the line forward to the present: the clocks agree, every system logs onto the
               line, every second is sealed
     world     the camera swings in low behind the line, a road through time; more systems join, each with its name, all logging
     end       the whole record from above, still running. A light runs the length of the line as the last words appear
     logo      the camera pushes on along the lines until the present has left the picture: the lines, the Clockchain line through
               the middle of them, and the logo over it on the same soft shadow as the cards. For the loop the lines leave one
               at a time, each running off after the present; the logo goes with the last of them, and the opening begins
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
const TA0 = -46, TA1 = 72;              /* the drawn stretch of time, story seconds */
const zT = (T) => -T;
const X = 0.25;                         /* half width of the ledger */

/* the four systems of Jeff's opening line, and the one thing each of them does. at: when it arrives, on its own words;
   ev: how long after that the thing happens. off: how far its own clock is out, in seconds. One is far worse than the rest */
const BAD = 1;
const SYS = [
  { x: -1.15, at: 0.3, ev: 0.65, off: 2.6,  name: 'Bank',     icon: 'bank',  does: 'Payment' },
  { x: 1.15,  at: 1.3, ev: 0.58, off: -9.7, name: 'Law firm', icon: 'deal',  does: 'Agreement' },
  { x: 2.3,   at: 2.3, ev: 0.74, off: 3.4,  name: 'AI agent', icon: 'chip',  does: 'AI interaction' },
  { x: -2.3,  at: 3.3, ev: 0.61, off: -2.9, name: 'Drone',    icon: 'drone', does: 'Decision' },
];
/* the systems that join later, named after the industries on the site. Faint at first, and running their own way like the rest.
   FROM: where each one is five seconds in (x, y) and the way it runs (sideways and up, per second) */
const MORE = [-3.45, 3.45, -4.6, 4.6, -5.75, 5.75, -6.9, 6.9, -8.05, 8.05], JOIN = 8;
const NAMES = ['Healthcare', 'Energy', 'Supply chain', 'Telecom', 'Government', 'Media', 'Aerospace', 'Identity'];
const FROM = [[-7, 3.0, -0.087, -0.105], [4.2, -3.6, 0.07, 0.087], [-9, -1.4, 0.105, 0.123], [5, -4.4, -0.087, -0.07], [-8, 0.6, -0.052, 0.158], [5.8, -4.8, -0.052, 0.105],
  [-12, 4.2, 0.07, 0.07], [6.8, -5.4, 0.052, -0.087], [-11, -3.6, -0.122, -0.087], [7.8, -6, -0.07, 0.07]];
const ORDER = [4, 1, 7, 10, 2, 0, 5, 11, 3, 6, 9, 1, 8, 2, 4, 10, 0, 7, 3, 5, 11, 2, 6, 1, 8, 0, 9, 3];
const GAPS = [0.27, 0.19, 0.32, 0.22, 0.29, 0.18, 0.25];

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
/* the moments of the story, set in init: the red clock; the question, and the answer their own clocks give; the line lands,
   its pulse goes out, the clock that was out is right; the four cross onto the line; the camera lets go of them */
let RED = 0, ASK = 0, CLAIM = 0, HIT = 0, WAVE = 0, RIGHT = 0, GO = 0, REL = 0, ANCH = 0;
let hooks = [], lineMats = [], ACT = [], LABELS = [];
const viewHU = { value: 400 }, fogU = { value: new THREE.Vector2(100, 200) };
/* m: 0..1 the swing in behind the line; end: 0..1 the closing crane; bad: 0..1 red; flat: 0..1 the rows around the line lie
   down beside it as the camera rises; hold: 1 while the camera stands still on the four events; open: 0..1 time opens out */
const F = { T: 0, z: 0, m: 0, end: 0, bad: 0, flat: 0, ok: 0, comet: 1e9, logo: 0, lab: 1, hold: 1, open: 0 };
const sx = () => (SM ? 0.9 : 1);                 /* phone: the lanes draw in a little */
/* how long a second is drawn. While the camera stands still the seconds are short (VIEW, set in poses), so everything that
   happens fits in one picture. Then time opens out: on a narrower stage a little less, so the logging stays in view */
const VIEW = { v: 26, sz: 0.4, fx: 0.36, up: 6.2, az: 64, el: 8, dist: 11.6, zo: -2.4 };
const szLate = () => (SM ? clamp((0.63 * H - 24) / 7.4 / (W / 5.35), 0.5, 1) : clamp((clamp(1 - 300 / W, 0.46, 0.68) * W - 80) / 8 / (H / 6.5), 0.66, 1));
const sz = () => lerp(VIEW.sz, szLate(), F.open);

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
    bad: col(c.dark ? '#ff6257' : '#d92d20'),
    accentRec: mix(c.accent, c.surface, c.dark ? 0.5 : 0.48),
    faint: mix(c.line2, c.fg3, c.dark ? 0.2 : 0.25),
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
  const k = { mesh, u, px: o.px }; mesh.userData.mk = k;
  return k;
}
const mw = new V3();
function mark(k, a, s = 1) {
  const c = k.cut; if (c && c.constant < 1e8 && a > 0 && k.mesh.getWorldPosition(mw).z > c.constant) a = 0;      /* the loop: gone with the line it sits on */
  k.mesh.visible = a > 0.004; k.u.uOp.value = a; k.u.uPx.value = k.px * s;
}

/* ---------- labels: HTML in the site fonts, placed by hand.
   side / over: [ax, ay, ox, oy, scale]: which point of the label sits on the anchor, and the offset in px. The two blend
   as the camera swings in behind the line; arc: how far the label rises on the way, so it clears what it passes. ---------- */
const pv = new V3();
function mkLabel(html, cls) {
  const el = document.createElement('div'); el.className = 'hm-l ' + cls; el.innerHTML = html; layer.appendChild(el);
  const l = { el, p: new V3(), side: [0, 0.5, 0, 0, 1], over: null, a: 0, w: 0, h: 0, k: null };
  LABELS.push(l); return l;
}
function placeLabels() {
  for (const l of LABELS) {
    let a = l.a * F.lab; if (a < 0.01) a = 0; let ax = 0, ay = 0;
    if (a) {
      pv.copy(l.p); pv.x *= sx(); pv.z *= sz(); pv.project(cam); ax = (pv.x + 1) * 0.5 * W; ay = (1 - pv.y) * 0.5 * H;
      if (l.edge) { a *= ramp(Math.min(ax, W - ax, ay, H - ay), l.edge[0], l.edge[1]); if (a < 0.01) a = 0; }      /* gone before the edge of the stage cuts it */
    }
    const op = a.toFixed(3);
    if (l._op !== op) { l._op = op; l.el.style.opacity = op; l.el.style.visibility = a ? 'visible' : 'hidden'; }
    if (!a) continue;
    if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    const f = l.side, d = l.over || f, k = l.k ?? F.m, q = (i) => lerp(f[i], d[i], k), arc = (l.arc || 0) * Math.sin(Math.PI * Math.pow(k, 0.7));
    let s = q(4), x = ax + q(2) - q(0) * l.w * s, y = ay + q(3) - q(1) * l.h * s - arc;
    if (l.fit && l.keepIn && x + l.w * s > W - 8) {      /* out of room on the right: a little smaller, rather than pushed back over what it names */
      s = Math.max(s * l.fit, (W - 8 - x) / l.w); x = ax + q(2) - q(0) * l.w * s; y = ay + q(3) - q(1) * l.h * s - arc;
    }
    if (l.maxR) x = lerp(x, Math.min(x, l.maxR[0] - l.w * s), l.maxR[1]);      /* kept clear of something to its right */
    if (l.keepIn) { const j = +l.keepIn; x = lerp(x, clamp(x, 8, W - 8 - l.w * s), j); y = lerp(y, clamp(y, 8, H - 8 - l.h * s), j); }      /* 0..1 */
    const tr = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (s === 1 ? '' : ' scale(' + s.toFixed(3) + ')');
    if (l._tr !== tr) { l._tr = tr; l.el.style.transform = tr; }
  }
}
const txt = (e, v) => { if (e._v !== v) { e._v = v; e.textContent = v; } };

const CSS = `
.hm-root{position:absolute;inset:0;overflow:hidden;pointer-events:none;
  --r:0;--ok:0;--hm-bad:#d92d20;--hm-ink:color-mix(in oklab,var(--accent) 64%,black);--hm-plate:color-mix(in srgb,var(--surface) 90%,transparent);}
:root[data-variant="eclipse"] .hm-root{--hm-ink:var(--accent);--hm-bad:#ff6257;}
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
/* a system's card. --m 0: name and clock. --m 1: a name tag, as .hm-tag. First value: card, second: tag */
.hm-card{--m:0;--k:calc(1 - var(--m));--pt:9px;--qt:4px;--pr:18px;--qr:11px;--pl:9px;--ql:5px;--g:13px;--h:8px;--rd:16px;--sd:9px;--i:50px;--j:23px;--sv:28px;--tv:15px;
  --n:11.5px;--o:13px;--ls:.08em;--c:27px;--cg:6px;
  display:flex;align-items:center;gap:calc(var(--g)*var(--k) + var(--h)*var(--m));border:1px solid var(--line-2);
  padding:calc(var(--pt)*var(--k) + var(--qt)*var(--m)) calc(var(--pr)*var(--k) + var(--qr)*var(--m)) calc(var(--pt)*var(--k) + var(--qt)*var(--m)) calc(var(--pl)*var(--k) + var(--ql)*var(--m));
  border-radius:calc(var(--rd)*var(--k) + var(--sd)*var(--m));background:var(--surface);
  box-shadow:0 22px 44px -22px color-mix(in oklab,var(--fg) calc(42%*var(--k)),transparent);}
:root[data-variant="eclipse"] .hm-card{background:color-mix(in oklab,var(--surface) calc(var(--m)*100%),var(--surface-2));box-shadow:0 24px 48px -20px color-mix(in oklab,#000 calc(100%*var(--k)),transparent);}
.hm-ic{display:grid;place-items:center;flex:none;overflow:hidden;width:calc(var(--i)*var(--k) + var(--j)*var(--m));height:calc(var(--i)*var(--k) + var(--j)*var(--m));border-radius:calc(10px*var(--k) + 5px*var(--m));background:var(--ic,var(--fg));color:var(--surface);}
.hm-l .hm-ic svg{width:calc(var(--sv)*var(--k) + var(--tv)*var(--m));height:calc(var(--sv)*var(--k) + var(--tv)*var(--m));stroke-width:calc(1.15 + .2*var(--m));}
.hm-cb{display:grid;gap:calc(var(--cg)*var(--k));}
.hm-cn{font-size:calc(var(--n)*var(--k) + var(--o)*var(--m));font-weight:500;line-height:1;letter-spacing:var(--ls);text-transform:uppercase;color:color-mix(in oklab,var(--fg) calc(var(--m)*100%),var(--fg-2));}
.hm-ct{font-size:calc(var(--c)*var(--k));line-height:1;letter-spacing:-.03em;color:var(--fg);opacity:calc(1.25 - 1.6*var(--m));}
/* the clock that is out: --r runs 0..1 */
.hm-card.out{border-color:color-mix(in oklab,var(--accent) calc(var(--ok)*100%),color-mix(in oklab,var(--hm-bad) calc(var(--r)*70%),var(--line-2)));}
.hm-card.out .hm-ic{--ic:color-mix(in oklab,var(--accent) calc(var(--ok)*100%),color-mix(in oklab,var(--hm-bad) calc(var(--r)*100%),var(--fg)));}
.hm-card.out .hm-ct{color:color-mix(in oklab,var(--hm-ink) calc(var(--ok)*100%),color-mix(in oklab,var(--hm-bad) calc(var(--r)*100%),var(--fg)));}
.hm-ev.out .hm-t{color:color-mix(in oklab,var(--hm-bad) calc(var(--r)*100%),var(--fg));}
.hm-ev{padding:4px 6px;border-radius:6px;background:var(--hm-plate);display:flex;align-items:center;gap:8px;}
.hm-n{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:500;line-height:1;letter-spacing:.04em;text-transform:uppercase;color:var(--fg);}
/* the order: a number on each event. Dark: by its own clock. Green: on the line */
.hm-ev>b{display:grid;place-items:center;flex:none;box-sizing:border-box;min-width:30px;height:30px;border-radius:15px;background:var(--fg);color:var(--surface);
  font-size:18px;font-weight:600;line-height:1;letter-spacing:0;transform-origin:50% 50%;}
.hm-ev[data-st="0"]>b{display:none;}
.hm-ev[data-st="2"]>b{background:var(--accent);color:#fff;}
:root[data-variant="eclipse"] .hm-ev[data-st="2"]>b{color:var(--bg);}
.hm-eb{display:grid;gap:4px;}
.hm-n svg{width:12px;height:12px;stroke-width:2.2;color:var(--hm-ink);}
.hm-t{font-size:16px;line-height:1;color:var(--fg);}
.hm-t i{font-style:normal;color:var(--hm-ink);}
.hm-ev.own .hm-t{color:var(--fg-2);}
.hm-q{display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:var(--fg);color:var(--surface);font:400 16px/1 var(--f-body);letter-spacing:-.005em;
  box-shadow:0 14px 30px -16px color-mix(in oklab,var(--fg) 55%,transparent);}
.hm-l.hm-q svg{width:15px;height:15px;stroke-width:2.4;}
.hm-q.g{background:var(--accent);color:#fff;font-weight:500;}
:root[data-variant="eclipse"] .hm-q.g{color:var(--bg);}
.hm-end{position:absolute;inset:0;opacity:0;will-change:opacity,transform;filter:drop-shadow(0 12px 13px color-mix(in oklab,var(--fg) 30%,transparent));}
:root[data-variant="eclipse"] .hm-end{filter:drop-shadow(0 13px 14px #000);}
.hm-end>*{position:absolute;top:0;left:0;}
.hm-end svg{display:block;fill:var(--brand-green,#00cc00);}
.hm-word{overflow:hidden;}
.hm-word img{display:block;max-width:none;height:100%;width:auto;}
.hm-ev.pre .hm-n svg{display:none;}
/* the name of a system that joins later */
.hm-tag.x{font-size:10.5px;padding:5px 8px;border-radius:7px;color:var(--fg-2);}
.hm-md .hm-n{font-size:10.5px;gap:5px;}
.hm-md .hm-t{font-size:12px;}
.hm-md .hm-clock{font-size:17px;}
.hm-md .hm-tag{font-size:11px;padding:6px 9px 6px 8px;}
.hm-md .hm-tag.x{font-size:9.5px;padding:4px 6px;}
.hm-md .hm-ev>b{min-width:25px;height:25px;font-size:15px;}
.hm-md .hm-ev{gap:6px;}
.hm-md .hm-card{--pt:7px;--qt:3px;--pr:14px;--qr:9px;--pl:7px;--ql:4px;--g:10px;--i:42px;--o:11px;--c:22px;}
.hm-sm .hm-card{--pt:6px;--qt:5px;--pr:10px;--qr:5px;--pl:6px;--ql:5px;--g:8px;--h:0px;--rd:12px;--sd:6px;--i:34px;--j:0px;--sv:20px;--tv:0px;--n:9px;--o:9px;--ls:.03em;--c:17px;--cg:4px;}
.hm-sm .hm-tag{font-size:9px;letter-spacing:.03em;padding:5px 5px;border-radius:6px;gap:4px;}
.hm-sm .hm-tag svg{display:none;}
.hm-sm .hm-tag.g i{width:7px;height:7px;border-width:2px;}
.hm-sm .hm-tag.x{font-size:7.5px;padding:3px 4px;border-radius:5px;}
.hm-sm .hm-clock{font-size:12px;padding:3px 2px;letter-spacing:-.02em;}
.hm-sm .hm-clock.g{font-size:14px;}
.hm-sm .hm-n{font-size:10px;letter-spacing:.03em;gap:4px;}
.hm-sm .hm-ev>b{min-width:21px;height:21px;font-size:13px;}
.hm-sm .hm-ev{gap:5px;}
.hm-sm .hm-ev.pre .hm-t{display:none;}
.hm-sm .hm-t{font-size:12px;}
.hm-sm .hm-ev{padding:3px 4px;}
.hm-sm .hm-q{font-size:14px;padding:8px 13px;}
.hm-sm .hm-q.w{display:block;white-space:normal;width:max-content;max-width:178px;text-align:center;line-height:1.25;border-radius:17px;}
`;

/* =====================================================================================
   BUILD
   ===================================================================================== */
const P = [];          /* every system: the four named ones, then the ones that join */
const PAST = 46;       /* how far back a timeline is drawn */

/* before Clockchain every system runs its own way: a straight line of its own through the picture, and its present runs along
   it, so everything it has drawn stays where it is: the camera can stand still and nothing drifts. All of it is laid out by
   what that camera sees. WAY: how far from the Clockchain line each one is seen (in units: the stage is VIEW.up of them high)
   as its event happens, and as the pulse reaches it. Its way is the straight line through the two: they drift apart.
   LAG: how far its own present is behind the true one (below 0: ahead): the clocks do not agree on now.
   ROW: how far from the line once in line: rows above and below it, which lie down beside it as the camera rises */
const WAY = { wide: [[1.1, 1.72], [-1.1, -1.4], [-2.42, -2.2], [2.25, 2.36]], phone: [[1, 1.22], [-1, -1.2], [-2.375, -2.42], [2.375, 2.4]] };
const ROW = { wide: [1.1, -1.1, -2.25, 2.25], phone: [1, -1, -2.375, 2.375] };
const LAG = [-0.25, 0.9, -0.4, 0.3];
/* the height in the world at which a point is seen sy units above the Clockchain line by the camera that stands still:
   x: how far across it is, t: its moment */
function seen(x, t, sy) {
  const az = RAD(VIEW.az), el = RAD(VIEW.el), d = VIEW.dist, dz = (zT(t) - zT(ANCH)) * VIEW.sz - VIEW.zo;
  const nx = Math.sin(az) * Math.cos(el), ny = Math.sin(el), nz = Math.cos(az) * Math.cos(el);      /* towards the camera */
  const ux = -Math.sin(az) * Math.sin(el), uy = Math.cos(el), uz = -Math.cos(az) * Math.sin(el);    /* up, on screen */
  const s = d * uz * dz / (d - nz * dz) + sy;                                                       /* the line itself, at that moment */
  return (s * (d - nx * x - nz * dz) - d * (ux * x + uz * dz)) / (d * uy + s * ny);
}
const ONE = new THREE.Quaternion(), FWD = new V3(0, 0, 1);
const soft = (x) => x * x * x * (x * (6 * x - 15) + 10);
const PULL = [[0.1, 1.5], [0.1, 1.6], [0.3, 1.6], [0.38, 1.6]];     /* when the pulse takes hold of each one, and how long it takes */
const snap = (x) => soft(Math.pow(x, 0.62));        /* quick to go, slow to settle */
const pulled = (i) => { const [a, d] = PULL[i] || [0.3 + 0.04 * (i - 4), 1.5]; return snap(ramp(F.T, WAVE + a, WAVE + a + d)); };
/* how far a system's own clock is out at this moment */
const offNow = (e) => (e.off || 0) * (1 - (e.i === BAD ? eio(ramp(F.T, WAVE + 0.1, RIGHT - 0.05)) : pulled(e.i)));
const frac = (x) => ((x % 1) + 1) % 1;
/* each system's own way, for this stage: where its present starts (p0), how it moves each second (vel) and how it is turned (q0) */
function ways() {
  const v = SM ? 'phone' : 'wide';
  P.forEach((e) => {
    if (e.named) {
      const [a, b] = WAY[v][e.i], lag = LAG[e.i], x = e.x * sx(), t1 = e.at + e.ev;
      const y1 = seen(x, t1 - lag, a), s = (seen(x, WAVE - lag, b) - y1) / (WAVE - t1);
      e.p0 = new V3(e.x, y1 - s * t1, lag); e.vel = new V3(0, s, -1); e.row = seen(x, 2.5, ROW[v][e.i]);
    }
    else {
      const f = FROM[e.i - 4]; e.vel = new V3(f[2], f[3], -1); e.p0 = new V3(f[0], f[1] * (SM ? 1.5 : 1), 0).addScaledVector(e.vel, -5); e.p0.z = 0;
      e.row = -Math.sign(e.x) * (2.6 + 0.6 * ((e.i - 4) >> 1));
    }
    e.len = e.vel.length();
    e.q0 = new THREE.Quaternion().setFromUnitVectors(FWD, e.vel.clone().multiplyScalar(-1 / e.len));
  });
}
/* place and turn a system for this moment: on its own way, then pulled into line beside the Clockchain line */
function placeSystem(e) {
  const { g } = e, k = pulled(e.i);
  if (k >= 1 && F.flat >= 1) { g.position.set(e.x, 0, F.z); g.quaternion.copy(ONE); g.scale.z = 1; return; }
  g.position.copy(e.p0).addScaledVector(e.vel, F.T); g.quaternion.copy(e.q0); g.scale.z = e.len;
  if (k > 0) { g.position.lerp(pv.set(e.x, e.row * (1 - F.flat), F.z), k); g.quaternion.slerp(ONE, k); g.scale.z = lerp(e.len, 1, k); }
}
/* a point on a system's own timeline, t seconds of the story, in scene space */
const onLane = (e, t, out) => out.set(0, 0, (F.T - t) * e.g.scale.z).applyQuaternion(e.g.quaternion).add(e.g.position);

function buildSystems() {
  const all = SYS.map((s) => ({ ...s, named: true })).concat(MORE.map((x, i) => ({ x, name: NAMES[i], at: i < JOIN ? ST.world.s + 0.5 + i * 0.13 : 1e6 })));
  all.forEach((s, i) => {
    const g = new THREE.Group(); scene.add(g);
    const role = s.named ? 'ink' : 'fg3', lr = s.named ? 'lane' : 'faint';
    const e = { ...s, i, g, cut: new THREE.Plane(new V3(0, 0, -1), 1e9) };
    e.stem = mkLine([[0, 0, 0], [0, HEAD, 0]], lr, 1, { parent: g, ro: 5 });
    e.head = mkMark({ shape: 1, px: s.named ? 17 : 13, border: 2, b: role, core: 0.42, parent: g, ro: 12 });
    e.lane = mkLine([[0, 0, 0], [0, 0, PAST]], lr, s.named ? 1.35 : 1.1, { reveal: true, parent: g });
    e.fut = mkLine([[0, 0, 0], [0, 0, -14]], 'laneFut', 1, { parent: g });
    e.beat = mkMark({ shape: 1, px: s.named ? 17 : 13, border: 1.6, fA: 0, b: role, parent: g, ro: 11 });
    P.push(e);
    if (!s.named) {      /* no present of its own to show yet: it runs on ahead, and draws back as it falls into line */
      e.ext = mkLine([[0, 0, 0], [0, 0, -26]], lr, 1.1, { reveal: true, parent: g });
      const arr = []; let z = -40; for (let n = i; z < 60; n++) { arr.push(0, 0, z, 0, 0, z + 0.002); z += [1.7, 3.1, 0.8, 2.4, 1.2][n % 5]; }
      e.far = mkSegs(arr, 'dust', 4, { parent: g });
      if (s.name) e.tag = mkLabel(s.name, 'hm-tag x');
    }
    if (s.named) {
      /* its own clock: ticks out of step with everyone else's, crossed so they show from any side */
      const f = ((s.off % 1) + 1) % 1, tk = [];
      for (let k = -30; k < 18; k++) { const z = zT(k - f); tk.push(-0.09, 0, z, 0.09, 0, z, 0, -0.09, z, 0, 0.09, z); }
      e.own = new THREE.Group(); g.add(e.own);
      e.ticks = mkSegs(tk, 'tickMajor', 1.1, { parent: e.own });
      if (i === BAD) {      /* its red lies over the line, so it can be wiped off along it, from the present back */
        e.rLane = mkLine([[0, 0, PAST], [0, 0, 0]], 'bad', 2.2, { reveal: true, parent: g, ro: 3 });
        e.rTicks = mkSegs(tk, 'bad', 1.2, { parent: e.own, ro: 4 });
      }
      e.card = mkLabel('<span class="hm-ic">' + svg(s.icon) + '</span><span class="hm-cb"><span class="hm-cn">' + s.name + '</span><span class="hm-ct"></span></span>', i === BAD ? 'hm-card out' : 'hm-card');
      e.ct = e.card.el.querySelector('.hm-ct'); e.ic = e.card.el.querySelector('.hm-ic');
      e.f = f;
    }
    ACT.push(() => {
      const T = F.T, k = pulled(i), up = HEAD * F.m, a = ramp(T, s.at, s.at + 0.4);
      placeSystem(e);
      e.head.mesh.position.y = e.beat.mesh.position.y = up; e.stem.scale.y = Math.max(1e-3, up / HEAD);
      const vis = a * (s.named ? 1 : 0.9);
      /* the heartbeat: everyone beats when their own clock turns over a second. Out of step, until the clocks agree */
      const b = frac(CLOCK0 + T + offNow(e)), calm = i === BAD ? 1 - win(T, WAVE, RIGHT, 0.1, 0.1) : 1;
      if (e.card) { const t = 'scale(' + (1 + 0.09 * calm * Math.pow(1 - b, 3)).toFixed(3) + ')'; if (e._ic !== t) { e._ic = t; e.ic.style.transform = t; } }
      mark(e.head, vis, (0.4 + 0.6 * backOut(ramp(T, s.at, s.at + 0.45))) * (1 + 0.16 * calm * Math.pow(1 - b, 4)));
      const bb = ramp(b, 0, 0.62); mark(e.beat, vis * calm * ramp(T, s.at + 0.4, s.at + 0.6) * Math.pow(1 - bb, 1.5) * 0.85, 1 + 1.15 * eout(bb));
      show(e.stem, vis * F.m);
      reveal(e.lane, s.named ? PAST * ramp(T, s.at - 0.1, s.at + 1.3) : PAST);
      show(e.lane, s.named ? ramp(T, s.at - 0.15, s.at + 0.1) : ramp(T, 0, 0.9));
      show(e.fut, vis * F.m * 0.9);
      if (!s.named) {
        const o = ramp(T, 0, 0.9);
        reveal(e.ext, 26 * (1 - k)); show(e.ext, k < 1 ? o : 0);
        e.far.position.z = (T * (0.5 + 0.06 * i)) % 9.2; show(e.far, o * 0.7 * (1 - ramp(k, 0.6, 1)));
        if (e.tag) {      /* its name, once it has joined */
          const l = e.tag; l.p.copy(g.position); l.p.y += up; l.side = l.over = [0.5, 1, 0, (SM ? -9 : -13) - (((i - 4) >> 1) % 2 ? (SM ? 13 : 21) : 0), 1];      /* every other one higher: they stand close */
          l.a = SM && i > 5 ? 0 : ramp(T, s.at + 0.2, s.at + 0.6) * (1 - ramp(F.end, 0.01, 0.2)); l.edge = SM ? [14, 28] : [26, 56];      /* a phone has room for the nearest two */
        }
        return;
      }
      const own = ramp(T, s.at + 0.2, s.at + 0.9) * (1 - ramp(k, 0.6, 1));
      e.own.position.z = T;
      const fk = frac(CLOCK0 + s.off), ticksTo = (t) => 2 * clamp(Math.floor(t + fk) + 31, 0, 48);      /* its ticks fall where its clock turns over */
      e.ticks.position.z = fk - e.f; e.ticks.geometry.instanceCount = ticksTo(T); show(e.ticks, own);
      if (i === BAD) {
        const on = ramp(T, RED, RED + 0.12), w = 17 * sine(ramp(T, WAVE + 0.05, RIGHT));      /* w: how far back the red has been wiped off */
        const left = T < RIGHT ? on : 0;
        reveal(e.rLane, PAST - w); show(e.rLane, left);
        e.rTicks.position.z = e.ticks.position.z; e.rTicks.geometry.instanceCount = ticksTo(T - w); show(e.rTicks, left * 0.8);
        e.head.u.uB.value.copy(PAL.ink).lerp(PAL.bad, F.bad).lerp(PAL.accent, F.ok); e.head.u.uH.value.copy(e.head.u.uB.value); e.beat.u.uB.value.copy(e.head.u.uB.value);
      }
      /* one card from start to end: name and clock beside the system's own present (a phone: over it, or under it). Full size
         while the clocks are the subject; it steps back when the question is asked. Once in line the clock is right, and as
         the camera rises the card shrinks into a name tag (--m). The outer two sit a little outwards, clear of the inner two */
      const l = e.card, m = eio(ramp(F.flat, 0.02, 0.76));
      if (l._m !== m) { l._m = m; l.el.style.setProperty('--m', m.toFixed(4)); l.w = 0; }
      onLane(e, T, l.p); l.p.y += up;
      pv.copy(l.p); pv.x *= sx(); pv.z *= sz(); const d = pv.distanceTo(cam.position), low = i === 1 || i === 2;
      const full = SM ? 0.85 : W < 860 ? 1 : clamp(H / 470, 0.85, 1), ask = eio(ramp(T, ASK - 0.5, ASK + 0.5));
      const size = lerp(full * lerp(1, SM ? 0.94 : 0.78, ask), 1, m) * (1 + 0.05 * (i === BAD ? F.ok : 0));
      l.side = SM ? [0.5, lerp(low ? 0 : 1, 1, m), 0, lerp(low ? 12 : -12, -14, m), size]
        : [lerp(0, s.x < 0 ? 1 : 0, m), lerp(i < 2 ? 0.5 : low ? 0.2 : 0.8, 0.5, m), lerp(16, s.x < 0 ? -20 : 20, m), 0, size];      /* as tags, each on its own side of the line */
      l.keepIn = 1 - F.m; l.fit = SM ? 0 : 0.8; l.maxR = i === 3 ? [W - 56, 1 - F.flat] : null;      /* the top one keeps clear of the pause button */
      l.a = ramp(T, s.at + 0.1, s.at + 0.5) * (1 - ramp(F.end, 0.01, 0.2));
      const zi = String(100 - Math.round(d * 2)); if (l._z !== zi) { l._z = zi; l.el.style.zIndex = zi; }
      txt(e.ct, hms(CLOCK0 + T + offNow(e)));
    });
  });
}
/* fine dust, so the space around the systems has depth. It too is drawn onto the timelines, and gone into them */
function buildDust() {
  const N = 420, from = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) from.push([(rnd() - 0.5) * 30, (rnd() - 0.5) * 11, 8 - rnd() * 48, rnd()]);
  const d = mkSegs(from.flatMap(([x, y, z]) => [x, y, z, x, y, z - 0.01]), 'dust', 2.2, { ro: 0 });
  const buf = d.geometry.attributes.instanceStart.data, xs = [0, ...SYS.map((s) => s.x), ...MORE].sort((a, b) => a - b); let was = 0;
  ACT.push(() => {
    const x0 = WAVE, u = ramp(F.T, x0, x0 + 2.1);
    show(d, ramp(F.T, 0, 0.8) * (1 - ramp(u, 0.55, 1)) * 0.75);
    if (u === was || (u >= 1 && was >= 1)) return; was = u;
    const rows = xs.map((x) => { const e = P.find((p) => p.x === x); return e ? e.row * (1 - F.flat) : 0; });
    from.forEach(([x, y, z, q], i) => {
      const k = snap(ramp(u, q * 0.25, 0.75 + q * 0.25)), j = Math.min(xs.length - 1, Math.floor(((x + 15) / 30) * xs.length));
      const a = buf.array, o = i * 6; a[o] = a[o + 3] = lerp(x, xs[j], k); a[o + 1] = a[o + 4] = lerp(y, rows[j], k);
    });
    buf.needsUpdate = true;
  });
}

/* the four things Jeff's sentence names: one on each system, in the order he names them, and you watch them happen. Each is
   stamped by its own system's clock, so by their clocks the order comes out wrong. Once the systems are in line each one
   crosses to the Clockchain line, in the order it happened, and takes its time from there. The next block seals it.
   LAB: where each one's label sits, [ax, ay, ox, oy]: first on its own timeline, behind the event and on the far side from
   the Clockchain line (a phone: under or over the event, on the near side, as the card is on the other); then on the line,
   fanned out so the four stand clear of each other, each on the side it came from */
const LAB = {
  wide: { pre: [[1, 1, -10, -9], [1, 0, -10, 9], [1, 0, -10, 9], [1, 1, -10, -9]], post: [[1, 1, 7, -26], [1, 0, 7, 26], [0, 0, -7, 26], [0, 1, -7, -26]] },
  phone: { pre: [[0.5, 0, 0, 9], [0.5, 1, 0, -9], [0.5, 1, 0, -9], [0.5, 0, 0, 9]], post: [[1, 1, 5, -17], [1, 0, 5, 17], [0, 0, -5, 17], [0, 1, -5, -17]] },
};
const vA = new V3(), vB = new V3(), EV = [];
function buildEvents() {
  const N = 32;
  SYS.forEach((s, p) => EV.push({ p, T: s.at + s.ev, noun: s.does, n: p + 1 }));
  [...EV].sort((a, b) => (a.T + SYS[a.p].off) - (b.T + SYS[b.p].off)).forEach((o, j) => { o.c = j + 1; });      /* the order their own clocks give */
  EV.forEach((o) => {
    const S = P[o.p];
    o.m = mkMark({ px: 19, border: 3, b: 'ink', ro: 13, parent: S.g });
    o.arc = mkLine(Array.from({ length: N + 1 }, (_, i) => [0, 0, i]), null, 1.8, { ro: 6 });
    o.dot = mkMark({ px: 9, border: 5, f: 'accent', halo: 5, ro: 14, minS: 0.7 });
    o.ring = mkMark({ px: 17, border: 2.6, halo: 5, ro: 13 });
    o.rip = mkMark({ px: 17, border: 1.6, fA: 0, ro: 3 });
    const l = o.l = mkLabel('<b></b><span class="hm-eb"><span class="hm-n">' + o.noun + svg('check') + '</span><span class="hm-t"><span></span><i></i></span></span>', o.p === BAD ? 'hm-ev pre out' : 'hm-ev pre own');
    l.no = l.el.querySelector('b'); l.ck = l.el.querySelector('svg'); l.hs = l.el.querySelector('.hm-t span'); l.ms = l.el.querySelector('.hm-t i'); l.el.style.zIndex = 101; l.k = 0;
    own(o.arc, S.cut);
    o.buf = o.arc.geometry.attributes.instanceStart.data;
    o.go = GO + 0.4 * (o.n - 1); o.land = o.go + 0.45; o.claim = CLAIM + 0.25 + 0.17 * (o.c - 1);
  });
  const first = [...EV].sort((a, b) => a.c - b.c)[0], last = EV[EV.length - 1];
  const pills = [mkLabel('Which came first?', 'hm-q'), mkLabel('Their clocks say: the ' + first.noun.toLowerCase(), 'hm-q'),
    mkLabel('Clockchain: one clock everyone can verify', 'hm-q g w'), mkLabel(svg('check') + EV[0].noun + ' came first', 'hm-q g')];
  pills.forEach((l) => { l.el.style.zIndex = 102; l.k = 0; });
  const mid = (EV[0].T + last.T) / 2;
  ACT.push(() => {
    const T = F.T, lab = LAB[SM ? 'phone' : 'wide'];
    EV.forEach((o) => {
      const S = P[o.p], l = o.l;
      if (o.p === BAD) { o.m.u.uB.value.copy(PAL.ink).lerp(PAL.bad, F.bad); o.m.u.uH.value.copy(o.m.u.uB.value); }
      const on = ramp(T, o.T, o.T + 0.35), fl = ramp(T, o.go, o.land), u = sine(fl), eu = eio(fl), k = ramp(T, o.land + 0.2, o.land + 1.2), landed = T >= o.land;
      const near = lerp(1, ramp(cam.position.z - zT(o.T) * sz(), 3.2, 6), F.m * (1 - F.end));
      /* it happens at its system's present, and stays where it happened */
      o.m.mesh.position.set(0, 0, T - o.T);
      mark(o.m, on * near * lerp(1, 0.55, k), (0.35 + 0.65 * backOut(on)) * lerp(1, 0.68, eu));
      /* across to the line, in an arc from wherever its own timeline is at this moment */
      onLane(S, o.T, vA); vB.set(0, 0, zT(o.T));
      const h = lerp(0.3, 0.35 + 0.24 * Math.abs(S.x), F.flat);
      const at = (x, out) => { out.copy(vA).lerp(vB, x); out.y += h * 4 * x * (1 - x); return out; };
      if (T >= o.go) {
        const a = o.buf.array;
        for (let i = 0; i <= N; i++) { at(i / N, pv); if (i < N) a.set([pv.x, pv.y, pv.z], i * 6); if (i) a.set([pv.x, pv.y, pv.z], i * 6 - 3); }
        o.buf.needsUpdate = true;
      }
      o.arc.geometry.instanceCount = Math.ceil(N * u); o.arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); o.arc.material.linewidth = lerp(1.8, 1.1, k);
      show(o.arc, (u > 0 ? 1 : 0) * near * lerp(1, 0.7, k) * (1 - F.end));
      at(u, o.dot.mesh.position); mark(o.dot, win(T, o.go - 0.05, o.land + 0.12, 0.1, 0.15));
      o.ring.mesh.position.copy(vB); o.rip.mesh.position.copy(vB);
      /* on the line: a ring and a ripple. Then the block that holds it is sealed: a second beat, and the ring is filled in */
      const sl = sealAt(o.land), r = ramp(T, o.land - 0.06, o.land + 0.32), w = ramp(T, o.land, o.land + 1), seal = T >= sl ? Math.pow(1 - ramp(T, sl, sl + 0.55), 2) : 0;
      o.ring.u.uCore.value = 0.46 * backOut(ramp(T, sl, sl + 0.3));
      mark(o.ring, r * near, (0.35 + 0.65 * backOut(r)) * (1 + 0.4 * seal) * (1 + 0.5 * Math.exp(-Math.pow((F.comet - o.T) * 1.6, 2))));
      mark(o.rip, w > 0 && w < 1 ? (1 - w) * 0.8 * near : 0, lerp(1, 5.5, eout(w)));
      /* one label all the way. Its number: nothing at first, then the order its own clock gives, then, on the line, the true one */
      const a = lab.pre[o.p], b = lab.post[o.p];
      l.p.copy(u > 0 ? o.dot.mesh.position : vA); l.side = [lerp(a[0], b[0], eu), lerp(a[1], b[1], eu), lerp(a[2], b[2], eu), lerp(a[3], b[3], eu), 1];
      l.a = ramp(T, o.T + 0.1, o.T + 0.4) * (1 - ramp(T, ST.world.s + 0.2, ST.world.s + 0.8)); l.keepIn = landed && T > REL ? 0 : 1; l.edge = landed && T > REL ? (SM ? [36, 70] : [56, 120]) : null;
      const st = landed ? 2 : T >= o.claim ? 1 : 0, t0 = st === 2 ? o.land : o.claim;
      if (l._st !== st) { l._st = st; l.el.dataset.st = st; l.no.textContent = st === 2 ? o.n : st === 1 ? o.c : ''; l.el.classList.toggle('pre', st < 2); if (o.p !== BAD) l.el.classList.toggle('own', st < 2); l.w = 0; }
      const pop = 'scale(' + (st ? 0.3 + 0.7 * backOut(ramp(T, t0, t0 + 0.3)) : 1).toFixed(3) + ')'; if (l._pop !== pop) { l._pop = pop; l.no.style.transform = pop; }
      /* its own stamp winds to the time on the line as it crosses */
      txt(l.hs, hms(CLOCK0 + o.T + SYS[o.p].off * (1 - u))); txt(l.ms, landed ? ms3(CLOCK0 + o.T) : '');
      l.ck.style.opacity = ramp(T, sl, sl + 0.25).toFixed(2);
    });
    /* the words, each where the eye already is. The question, and the answer their clocks give: in the middle of the four.
       What Clockchain is: on its line, where it has just landed. And, once the last of the four is sealed, the answer: on the
       line beside them (a phone: under them) */
    const ans = Math.max(sealAt(last.land), last.land + 0.15) + 0.05, sc = SM ? 1 : W < 900 ? 1 : 1.12;
    const t = [[ASK, CLAIM - 0.3, CLAIM], [CLAIM, ST.line.s - 0.2, ST.line.s + 0.1], [HIT + 0.15, GO - 0.4, GO - 0.1], [ans, REL + 1, REL + 1.6]];
    pills.forEach((l, i) => {
      const [a, b, c] = t[i], s = sc * (0.82 + 0.18 * backOut(ramp(T, a, a + 0.38)));
      l.a = ramp(T, a, a + 0.3) * (1 - ramp(T, b, c)); l.keepIn = 1; l.edge = null;
      if (i < 2) { l.p.set(0, 0, zT(SM ? ANCH + (0.5 - VIEW.fx) * W / VIEW.v : mid)); l.side = [0.5, 0.5, 0, 0, s]; }
      else if (i === 2) { l.p.set(0, 0, zT(HIT)); l.side = [1, 0.5, SM ? -18 : -24, 0, s]; }
      else {      /* beside them if there is room before the present, else under them */
        if (SM || VIEW.v < 25.4) { l.p.set(0, 0, zT(mid)); l.side = [0.5, 0, 0, SM ? 54 : 70, s / sc]; } else { l.p.set(0, 0, zT(last.T)); l.side = [0, 0.5, 26, 0, s / sc * 1.06]; }
        if (T > REL) { l.keepIn = 0; l.edge = [20, 90]; }
      }
    });
  });
}

/* the Clockchain line: real time, a tick every second, a block closed every second */
function buildLine() {
  const t0 = ST.line.s + 0.1, tl = GO + 0.25;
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
  const wave = mkMark({ px: 20, border: 3, fA: 0, ro: 3, minS: 1 });      /* the pulse: square to the eye, centred on the present */
  /* a pulse of light that runs along the line: a bright tip and a tail */
  const tip = mkMark({ px: 13, border: 7, f: 'accent', halo: 8, ro: 16, minS: 0.8 });
  const tail = [[3.4, 3.4], [1.9, 4.6], [0.8, 6]].map(([n, w]) => { const l = mkLine([[0, 0, 0], [0, 0, 1]], 'accent', w, { ro: 5 }); l.userData.n = n; return l; });
  /* the block that has just closed: its edges are drawn round from the back, and meet at the front */
  const lock = [-1, 1].map((d) => mkLine([[0, 0, 1], [d * X, 0, 1], [d * X, 0, 0.5], [d * X, 0, 0], [0, 0, 0]], 'accent', 3, { reveal: true, ro: 5 }));
  const lead = mkLabel('', 'hm-lead');
  LINE.tag = tag; LINE.clk = clk;
  ACT.push(() => {
    const T = F.T, u = 1 - Math.pow(1 - ramp(T, t0, HIT), 1.5), now = CLOCK0 + T, fr = ((CLOCK0 % 1) + 1) % 1;
    /* it comes in from the left edge of the picture, and catches up with the present */
    const run = t0 - (ANCH - VIEW.fx * W / VIEW.v) + 1.5, len = u > 0 ? T - TA0 - run * (1 - u) : 0;
    beat.position.z = fr;                                 /* whole seconds land on whole seconds */
    reveal(trail, len); show(trail, u > 0 ? 1 : 0);
    reveal(axis, len + 60 * ramp(T, HIT, HIT + 1)); show(axis, u > 0 ? 1 : 0);
    const ta = ramp(T, HIT, HIT + 0.7);
    show(ticks, ta); show(minor, ta * 0.9);
    /* the ledger: blocks up to the last whole second. A new one lights up as it closes */
    const la = ramp(T, tl, tl + 0.5), sealed = Math.floor(now) - CLOCK0, n = Math.round(sealed + fr) - TA0, since = T - sealed;
    blocks.geometry.instanceCount = Math.max(0, n + 1); show(blocks, la);
    rails.forEach((r) => { reveal(r, n); show(r, la); });
    const L = Math.max(0.01, sealed - (TA0 - fr));
    fill.scale.set(2 * X, L, 1); fill.position.set(0, 0, zT(sealed - L / 2)); fill.visible = la > 0; fill.material.opacity = la * (C.dark ? 0.1 : 0.08);
    flash.scale.set(2 * X, 1, 1); flash.position.set(0, 0, zT(sealed - 0.5)); flash.material.opacity = la * 0.5 * Math.pow(1 - since, 2.4) * ramp(since, 0, 0.06); flash.visible = la > 0;
    lock.forEach((o) => { o.material.linewidth = lerp(3, 1.6, F.end); o.position.set(0, 0, zT(sealed)); reveal(o, (1 + 2 * X) * sine(ramp(since, 0, 0.32))); show(o, la * (1 - ramp(since, 0.4, 0.95))); });
    /* the light: it draws the line on arrival, and runs the length of it once more as the closing words appear */
    const e1 = END_HIT(), run2 = ramp(T, e1 - 1.3, e1), c1 = T >= t0 && T < HIT + 0.3, c2 = run2 > 0 && T < e1 + 0.3;
    F.comet = c2 ? T - 17 * (1 - Math.pow(run2, 0.8)) : 1e9;
    const at = c2 ? F.comet : TA0 + len, ca = c1 ? 1 - ramp(T, HIT, HIT + 0.3) : c2 ? ramp(run2, 0, 0.1) * (1 - ramp(T, e1, e1 + 0.3)) : 0;
    const sh = c1 ? 1 - ramp(T, HIT, HIT + 0.22) : c2 ? 1 - ramp(T, e1, e1 + 0.22) : 0;
    tip.mesh.position.set(0, 0, zT(at)); mark(tip, ca * (sh > 0 ? 1 : 0), c2 ? 1.35 : 1);
    tail.forEach((l) => { l.position.set(0, 0, zT(at)); l.scale.z = Math.max(0.01, l.userData.n * sh); show(l, ca); });
    /* the pulse: one ring from the present, a breath after the line lands. It puts everything in order. A smaller one closes the story */
    const w1 = ramp(T, WAVE, WAVE + 1.3), w2 = ramp(T, e1, e1 + 1.2), w = [w1, w2].find((x) => x > 0 && x < 1) || 0;
    wave.mesh.position.set(0, 0, F.z); wave.u.uBW.value = lerp(4, 1.4, w);
    mark(wave, w > 0 ? Math.pow(1 - w, 1.5) * 0.9 : 0, lerp(1, (w1 < 1 ? 1.5 * W : 0.5 * W) / 20, eout(w)));
    const a = ramp(T, HIT - 0.06, HIT + 0.08);
    cur.mesh.position.set(0, 0, F.z); pulse.mesh.position.copy(cur.mesh.position);
    const f = frac(now), hit = Math.pow(1 - ramp(T, HIT, HIT + 0.5), 2) * (T >= HIT - 0.06 ? 1 : 0) + (T >= e1 ? Math.pow(1 - ramp(T, e1, e1 + 0.6), 2) : 0);
    mark(cur, a, 1 + 0.55 * hit + 0.1 * Math.pow(1 - f, 4));
    mark(pulse, a * Math.pow(1 - f, 2) * 0.6, 1 + 1.5 * eout(f));
    tag.p.set(0, 0, F.z); clk.p.copy(tag.p);
    tag.keepIn = clk.keepIn = 1 - F.m; tag.edge = clk.edge = F.end > 0.5 ? [30, 80] : null;      /* at the end the present leaves the picture: they go before the edge cuts them */
    /* beside the present: its name over the line and its clock under it while the systems stand in rows (a phone: over and
       under the present itself); then, as they lie down beside it, name and clock in one row along the line (a phone: above it) */
    const fl = F.flat, mixed = (a, b) => a.map((v, i) => lerp(v, b[i], fl)), q = !SM && W < 1000 ? 0.9 : 1;
    if (SM) {
      tag.side = mixed([0.5, 1, 0, -14, 1], [0.5, 1, 0, -74, 1]); clk.side = mixed([0, 0, -10, 14, 1], [0.5, 1, 0, -54, 1]);
      const out = 36 * Math.sin(Math.PI * fl); tag.side[2] += out; clk.side[2] += out;
    } else {      /* the clock goes out past the name first, then up beside it */
      const r = LINE.row[1], a = Math.sqrt(fl), b = fl * fl;
      tag.side = mixed([0, 1, 15, -5, q], LINE.row[0]); clk.side = [0, lerp(0, r[1], b), lerp(13, r[2], a), lerp(4, r[3], b), lerp(q, r[4], fl)];
    }
    /* its clock at once: the one clock. Its name tag as the words that say what it is leave */
    clk.a = ramp(T, HIT + 0.12, HIT + 0.45); tag.a = ramp(T, GO - 0.4, GO - 0.1);
    if (SM) { clk.a *= 1 - win(T, GO - 0.4, REL + 2.1, 0.3, 0.5); tag.a = ramp(T, REL + 1.6, REL + 2.1); }      /* a phone: they make room while the four are given their times */
    else clk.a *= 1 - win(T, REL + 0.5, REL + (W < 760 ? 3.4 : 2.5), 0.3, 0.4);      /* the clock steps aside while the camera moves (the present swings out to the right, and there is no room for the row), and comes back beside the name */
    /* once the view has depth the name stands over the present on a thin lead, taller for the closing view */
    const h = Math.round(lerp(SM ? 92 : 128, SM ? 58 : W < 1000 ? 84 : 92, F.end));
    lead.p.copy(tag.p); lead.a = tag.a * ramp(F.m, 0.75, 1);
    if (lead._h !== h) { lead._h = h; lead.el.style.height = (h - 12) + 'px'; lead.w = 0; }
    lead.over = [0.5, 1, 0, -12, 1]; clk.over = [0.5, 1, 0, -h, 1]; tag.over = [0.5, 1, 0, -h - (SM ? 21 : 29), 1];
    txt(cs, hms(now)); txt(cm, ms3(now));
  });
}
const LINE = { cut: new THREE.Plane(new V3(0, 0, -1), 1e9) };
const END_HIT = () => ST.end.s + 0.85;                /* the closing pulse reaches the present as the last words appear */

/* logging: something happens on a system's lane, crosses to the line and lands as a green ring. First the four, steadily;
   then, as more systems join, all of them, more and more */
function buildLogs() {
  const list = [], four = [0, 1, 3, 2, 1, 0, 2, 3], gap = [0.62, 0.48, 0.7, 0.44];
  let t = REL + 1.7;
  for (let i = 0; t < ST.world.s + 0.5; i++) { list.push({ T: t, p: four[i % four.length] }); t += gap[i % gap.length]; }
  t = ST.world.s + 0.9;
  for (let i = 0; t < ST.logo.s - 1.1; i++) { list.push({ T: t, p: ORDER[i % ORDER.length] }); t += GAPS[i % GAPS.length]; }
  list.forEach((o) => {
    const e = P[o.p], g = new THREE.Group(); g.position.z = zT(o.T); scene.add(g);
    const N = 32, lift = 0.35 + 0.24 * Math.abs(e.x), pts = [];
    for (let i = 0; i <= N; i++) { const s = i / N; pts.push([e.x * (1 - s), lift * 4 * s * (1 - s), 0]); }
    const arc = mkLine(pts, null, 1.8, { parent: g, ro: 6 });
    const src = mkMark({ px: 9, border: 2.2, b: e.named ? 'ink' : 'fg3', parent: g, ro: 9 }); src.mesh.position.x = e.x; own(arc, e.cut); own(src.mesh, e.cut);
    const dot = mkMark({ px: 9, border: 5, f: 'accent', halo: 5, parent: g, ro: 14, minS: 0.7 });
    const ring = mkMark({ px: 13.5, border: 2.6, halo: 3.5, parent: g, ro: 13 });
    const rip = mkMark({ px: 17, border: 1.6, fA: 0, parent: g, ro: 3 });
    const go = o.T + 0.1, land = go + 0.5;
    ACT.push(() => {
      const T = F.T; g.visible = T >= o.T; if (!g.visible) return;
      const near = lerp(1, ramp(cam.position.z - g.position.z * sz(), 3.2, 6), F.m * (1 - F.end));   /* thin out what slides past the camera */
      const on = ramp(T, o.T, o.T + 0.3), u = sine(ramp(T, go, land)), k = ramp(T, land + 0.2, land + 1.2);
      mark(src, on * near * lerp(1, 0.55, k), 0.4 + 0.6 * backOut(on));
      arc.geometry.instanceCount = Math.ceil(N * u); arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); arc.material.linewidth = lerp(1.8, 1.1, k);
      show(arc, (u > 0 ? 1 : 0) * near * lerp(1, 0.7, k));
      dot.mesh.position.set(e.x * (1 - u), lift * 4 * u * (1 - u), 0);
      mark(dot, win(T, go - 0.05, land + 0.12, 0.1, 0.15));
      const r = ramp(T, land - 0.06, land + 0.32);
      mark(ring, r * near, (0.35 + 0.65 * backOut(r)) * (1 + 0.5 * Math.exp(-Math.pow((F.comet - o.T) * 1.6, 2))));
      const w = ramp(T, land, land + 1);
      mark(rip, w > 0 && w < 1 ? (1 - w) * 0.8 * near : 0, lerp(1, 3.4, eout(w)));
    });
  });
}


/* the ending: the Clockchain logo, over the lines. The mark is drawn from the measures of the logo file (286 units high); the name
   is the logo file itself, cropped. Nothing behind it is dimmed or blurred: the same soft shadow as the cards lifts it off the lines */
const MK = { R: 142.7, cy: 143.2, r: 111, ry: 112, d: 55.8, dy: 56.5, x: 402, w: 1211, h: 286 };
const LOGO = {};
function buildLogo() {
  const el = document.createElement('div'); el.className = 'hm-end'; layer.appendChild(el);
  const c = (cy, r, st) => '<circle cx="142.8" cy="' + cy + '" r="' + r + '"' + (st || '') + '/>';
  el.innerHTML = '<svg viewBox="0 0 286 286" aria-hidden="true">' + c(MK.cy, MK.R) + c(MK.ry, MK.r, ' style="fill:var(--surface)"') + c(MK.dy, MK.d)
    + '</svg><div class="hm-word"><img alt="" src="' + new URL('../assets/clockchain-logo-full.png', import.meta.url).href + '"></div>';
  const q = (s) => el.querySelector(s); Object.assign(LOGO, { el, svg: q('svg'), word: q('.hm-word'), img: q('img') });
  if (LOGO.img.decode) LOGO.img.decode().catch(() => {});
  ACT.push(() => {
    /* always drawn, never switched on and off: it is ready when it is needed, so nothing stutters as it first shows */
    const a = F.logo, on = a > 0.002; if (!on && !LOGO.on) return; LOGO.on = on;
    const rise = (7 * (1 - eio(ramp(F.T, ST.logo.s + 1.5, ST.logo.s + 2.4)))).toFixed(2);
    el.style.opacity = on ? a.toFixed(3) : '0'; el.style.transform = 'translateY(' + rise + 'px)';
  });
}
/* the loop. While the logo is still up the lines leave one at a time, each running off after the present, the way time runs:
   the faint outer ones first, then the four systems, the Clockchain line last, and the logo goes with it. Each line has its own
   cut across time: everything of it behind the cut is gone, rings and arcs too, and the cut races ahead until nothing is left */
const RUNOFF = 0.7, EXIT = [];
function own(root, plane) {
  root.traverse((o) => {
    if (o.userData.cut) return; o.userData.cut = plane;
    if (o.userData.mk) o.userData.mk.cut = plane; else if (o.material) o.material.clippingPlanes = [plane];
  });
}
function exits() {
  const E = TOTAL - 0.04, by = (a, b) => Math.abs(b.x) - Math.abs(a.x) || a.x - b.x;
  const sys = P.filter((e) => e.named).sort(by), faint = P.filter((e) => !e.named).sort(by), g = E - RUNOFF, n0 = g - 0.3 - 0.24 * (sys.length - 1);
  EXIT.length = 0;
  faint.forEach((e, j) => EXIT.push({ e, cut: e.cut, s: n0 - 0.2 - 0.05 * (faint.length - 1 - j) }));
  sys.forEach((e, k) => EXIT.push({ e, cut: e.cut, s: n0 + 0.24 * k }));
  EXIT.push({ cut: LINE.cut, s: g });
  P.forEach((e) => own(e.g, e.cut));
  scene.traverse((o) => { if (!o.userData.cut) own(o, LINE.cut); });
}
function ending() {
  const L = ST.logo.s, T = F.T, E = TOTAL - 0.04, z0 = F.z * sz(), x0 = EXIT[0].s;
  F.logo = eio(ramp(T, L + 1.5, L + 2.4)) * (1 - eio(ramp(T, E - 0.8, E)));
  F.lab = 1 - ramp(T, x0 - 0.5, x0 - 0.1);
  for (const x of EXIT) {
    const u = ramp(T, x.s, x.s + RUNOFF);
    if (u <= 0 || u >= 1) { x.cut.constant = u <= 0 ? 1e9 : -1e9; continue; }
    /* from the oldest moment of this line in the picture to the newest, gathering speed */
    if (x.e) x.e.g.getWorldPosition(mw); else mw.set(0, 0, 0);
    const wx = mw.x, wy = mw.y; let lo = 1e9, hi = -1e9;
    for (let d = -14; d <= 70; d += 1.5) { pv.set(wx, wy, z0 + d).project(cam); if (Math.abs(pv.x) < 1.15 && Math.abs(pv.y) < 1.15 && pv.z < 1) { lo = Math.min(lo, d); hi = Math.max(hi, d); } }
    if (lo > hi) { lo = 0; hi = 30; }
    x.cut.constant = z0 + lerp(hi + 2, lo - 2, Math.pow(u, 1.5));
  }
}

/* =====================================================================================
   CAMERA: one unbroken move. It stands still on the four events until they have their answer (F.hold), side-on, time running
   left to right; then it lets go, follows the line forward to the present and rides it from there, round to behind the lines.
   x, y, zo: what it looks at (zo: how far behind that moment); az 90 is side-on; az 0 is straight behind, time running away
   ===================================================================================== */
function poses() {
  const asp = W / H, tan = Math.tan(RAD(cam.fov / 2)), need = (w) => w / (2 * tan * asp), tall = (h) => h / (2 * tan);       /* distance that shows w units across, h units up */
  /* the still part: how many pixels a second gets (v), where the first event sits across the stage (fx), and from that how long
     a second is drawn. Tall enough for the four rows and their cards */
  const up = SM ? 6.6 : 6.2, az0 = SM ? 78 : 64, ppu = H / up, n = SM ? 0 : clamp((W - 560) / 560);
  VIEW.v = SM ? 14.5 : clamp(W / 40, 18, 26); VIEW.fx = SM ? 0.33 : lerp(0.3, 0.36, n);
  VIEW.sz = VIEW.v / (ppu * Math.sin(RAD(az0)));
  Object.assign(VIEW, { up, az: az0, el: 8, dist: tall(up), zo: -(0.5 - VIEW.fx) * W / (ppu * Math.sin(RAD(az0))) });
  const still = { x: 0, y: 0, zo: VIEW.zo, dist: VIEW.dist, el: VIEW.el, az: az0 - 2, fn: 0.85, ff: 2.7 };
  if (SM) {
    const wd = Math.max(12, need(7.9)), ed = Math.max(25, need(12));
    return {
      open: still, open2: { az: az0 }, hold: { az: az0 + 1 },
      log: { x: 0, y: 0, zo: 1.75, dist: need(5.9), el: 56, az: 14, fn: 0.85, ff: 2.6 }, log2: { az: 10, el: 54 },
      world: { x: 0, y: 0.35, zo: -1.2, dist: wd, el: 25, az: 8, fn: 0.9, ff: 3 }, world2: { az: 9 },
      end: { x: 0, y: 0.5, zo: 4.6, dist: ed, el: 44, az: 22, fn: 1.35, ff: 2.3 }, end2: { az: 28, el: 41 },
      /* on along the lines: the present leaves the picture ahead, the lines fill it, and the Clockchain line runs through the middle */
      out: { x: 0, y: 0, zo: 5.5, dist: ed * 0.5, el: 30, az: 48, fn: 1.2, ff: 3 }, out2: { zo: 5.9, dist: ed * 0.46, az: 50 },
    };
  }
  const r = clamp((W - 720) / 320), wd = Math.max(8.6, need(10)), ed = Math.max(20, need(25)), late = szLate();      /* n, r: 0 small tablet, 1 desktop */
  return {
    open: still, open2: { az: az0 + 1 }, hold: { az: az0 + 2.5, el: 8.5 },
    log: { x: lerp(1.2, 0, r), y: 0, zo: lerp(1.6, 2.7, r), dist: lerp(10.6, 9.3, r) + 3.4 * r * (1 - r), el: lerp(41, 33, r), az: lerp(45, 59, r), fn: 0.85, ff: 2.7 }, log2: { az: lerp(41, 54, r), y: lerp(0, -0.22, r), zo: lerp(1.6, 3.1, r), dist: lerp(10.8, 10.2, r) + 3.4 * r * (1 - r) },
    world: { x: 0, y: 0.6, zo: -0.6, dist: wd * 1.12, el: 12.5, az: 13, fn: 1, ff: 3.4 }, world2: { az: 9, dist: wd, el: 11 },
    end: { x: 0, y: 0.4, zo: 7.2, dist: ed, el: 33, az: 56, fn: 1.5, ff: 2.6 }, end2: { az: 58 },
    /* on along the lines: the present leaves the picture ahead, the lines fill it, and the Clockchain line runs through the middle */
    out: { y: 0, zo: 17 * late, dist: ed * 0.46, el: 27, az: 52, fn: 1.3, ff: 3.2 }, out2: { zo: 17.8 * late, dist: ed * 0.42, az: 51 },
  };
}
let KEYS = null;
function cameraPath() {
  const l = ST.line.s, w = ST.world.s, e = ST.end.s, P0 = poses(); let last = {};
  KEYS = [['open', 0], ['open2', l], ['hold', REL], ['log', REL + 3], ['log2', w - 0.3], ['world', w + 2.5],
    ['world2', e - 0.5], ['end', e + 2.4], ['end2', ST.logo.s], ['out', ST.logo.s + 2.3], ['out2', TOTAL]].map(([n, t]) => ({ t, p: (last = { ...last, ...P0[n] }) }));
  /* a smooth curve through the poses that never overshoots: the speed at each one is shared by both sides, so nothing stops dead */
  KEYS.forEach((k, i) => {
    k.v = {};
    for (const n in k.p) {
      const a = KEYS[i - 1], b = KEYS[i + 1], s0 = a ? (k.p[n] - a.p[n]) / (k.t - a.t) : 0, s1 = b ? (b.p[n] - k.p[n]) / (b.t - k.t) : 0;
      k.v[n] = s0 * s1 > 0 ? (2 * s0 * s1) / (s0 + s1) : 0;
    }
  });
}
function camera() {
  const T = F.T; let i = 0; while (i < KEYS.length - 2 && T > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], d = b.t - a.t, u = clamp((T - a.t) / d), u2 = u * u, u3 = u2 * u, p = {};
  for (const n in a.p) p[n] = (2 * u3 - 3 * u2 + 1) * a.p[n] + (u3 - 2 * u2 + u) * d * a.v[n] + (3 * u2 - 2 * u3) * b.p[n] + (u3 - u2) * d * b.v[n];
  /* standing still it looks at the moment the first event happened; riding, at the present */
  const az = RAD(p.az), el = RAD(p.el), z = lerp(F.z, zT(ANCH), F.hold) * sz() + p.zo;
  cam.position.set(p.x + p.dist * Math.sin(az) * Math.cos(el), p.y + p.dist * Math.sin(el), z + p.dist * Math.cos(az) * Math.cos(el));
  cam.lookAt(p.x, p.y, z); cam.updateMatrixWorld();
  fogU.value.set(p.dist * p.fn, p.dist * p.ff); scene.fog.near = fogU.value.x; scene.fog.far = fogU.value.y;
}

/* where the names and the Clockchain clock sit */
function layout() {
  const M = SM ? 46 : clamp(W * 0.07, 58, 84), q = M / MK.h, lw = (MK.x + MK.w) * q, bx = (W - lw) / 2, by = (H - M) / 2;
  LOGO.svg.style.cssText = 'left:' + bx + 'px;top:' + by + 'px;width:' + M + 'px;height:' + M + 'px;';
  LOGO.word.style.cssText = 'left:' + (bx + MK.x * q) + 'px;top:' + by + 'px;width:' + MK.w * q + 'px;height:' + M + 'px;'; LOGO.img.style.marginLeft = -MK.x * q + 'px';
  P.filter((e) => e.named).forEach((e) => { e.card.over = [0.5, 1, 0, Math.abs(e.x) > 2 && W < 920 ? (SM ? -38 : -44) : -15, SM ? 1 : 0.94]; e.card.arc = SM ? 0 : e.i % 2 ? 42 : 18; });
  LINE.tag.arc = SM ? 0 : 84; LINE.clk.arc = SM ? 0 : 50; LINE.tag.el.style.zIndex = LINE.clk.el.style.zIndex = 99;
  if (SM) return;
  LINE.row = [[0, 0.5, 20, 0, 1], [0, 0.5, 20 + LINE.tag.el.offsetWidth + 12, 0, 1]];      /* name, then clock, along the line */
}

/* =====================================================================================
   CONTRACT (see agents/player.js)
   ===================================================================================== */
export default {
  async init(ctx) {
    C = ctx.colors; W = Math.max(1, ctx.w); H = Math.max(1, ctx.h); SM = W < 560;
    let acc = 0; ctx.story.steps.forEach((s) => { ST[s.id] = { s: acc, d: s.dur }; acc += s.dur; }); TOTAL = acc;
    /* one thing at a time: the line lands; it says what it is; the pulse, and everyone falls into line; the four cross over */
    RED = 5; ASK = ST.question.s + 0.2; CLAIM = ASK + 1.5; ANCH = SYS[0].at + SYS[0].ev;
    HIT = ST.line.s + 0.75; WAVE = HIT + 0.75; RIGHT = WAVE + 1.4; GO = WAVE + 1.9; REL = ST.log.s;
    if (!document.getElementById('hm-style')) { const st = document.createElement('style'); st.id = 'hm-style'; st.textContent = CSS; document.head.appendChild(st); }
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.outputColorSpace = THREE.LinearSRGBColorSpace;
    R.setPixelRatio(Math.min(2, ctx.dpr || 1)); R.setClearColor(0x000000, 0); R.localClippingEnabled = true;
    root = document.createElement('div'); root.className = 'hm-root';
    layer = document.createElement('div'); layer.className = 'hm-layer';
    root.append(R.domElement, layer); ctx.host.appendChild(root);
    scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 100, 200);
    cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 400);
    if (document.fonts && document.fonts.ready) { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]); }
    buildDust(); buildSystems(); buildEvents(); buildLine(); buildLogs(); buildLogo(); exits();
    this.theme(C); this.resize(W, H);
  },
  frame(s) {
    const T = s.t;
    readLiveClock();
    /* everything runs on the live time, picked up at the start of every loop. Once the line is on screen its time is settled:
       a pause, or a correction of the live clock, never changes a timestamp that has been logged */
    if (s.playing) played = true;
    if (!clockSet || (s.playing && T < ST.line.s && apart(wall(), CLOCK0 + T) > 0.25)) { CLOCK0 = wall() - T; clockSet = true; stampRev++; }
    if (!played && (stampRev === 1 || apart(wall(), CLOCK0 + T) > 6)) {
      /* a still picture: on the live time to the second, at a moment when the last event has just been sealed */
      CLOCK0 = Math.floor(wall() - T) + 0.45; stampRev++;
    }
    F.T = T; F.z = zT(T);
    F.hold = 1 - eio(ramp(T, REL, REL + 2.8)); F.open = eio(ramp(T, REL + 0.1, REL + 2.9));
    F.m = eio(ramp(T, ST.world.s, ST.world.s + 2.4)); F.end = eio(ramp(T, ST.end.s - 0.4, ST.end.s + 1.8));
    F.bad = ramp(T, RED, RED + 0.12) * (1 - ramp(T, RIGHT - 0.08, RIGHT)); F.ok = ramp(T, RIGHT - 0.08, RIGHT) * (1 - ramp(T, RIGHT + 0.3, RIGHT + 0.95));
    F.flat = soft(ramp(T, REL + 0.15, REL + 2));
    if (root._r !== F.bad) { root._r = F.bad; root.style.setProperty('--r', F.bad.toFixed(3)); }
    if (root._ok !== F.ok) { root._ok = F.ok; root.style.setProperty('--ok', F.ok.toFixed(3)); }
    scene.scale.set(sx(), 1, sz());
    camera(); ending();
    for (const f of ACT) f();
    placeLabels();
    const ga = ramp(T, 0, 0.4).toFixed(3);      /* the loop needs no fade at the end: the lines have left, one by one */
    if (root._ga !== ga) { root._ga = ga; root.style.opacity = ga; }
    R.render(scene, cam);
  },
  resize(w, h) {
    W = Math.max(1, w); H = Math.max(1, h); SM = W < 560;
    root.classList.toggle('hm-sm', SM); root.classList.toggle('hm-md', !SM && W < 860);
    R.setSize(W, H, false); viewHU.value = H;
    cam.aspect = W / H; cam.updateProjectionMatrix();
    lineMats.forEach((m) => m.resolution.set(W, H));
    LABELS.forEach((l) => { l.w = 0; });
    cameraPath(); ways(); layout();
  },
  theme(colors) { C = colors; PAL = derive(colors); hooks.forEach((f) => f()); scene.fog.color.copy(PAL.surface); }
};
