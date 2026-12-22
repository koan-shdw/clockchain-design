/* HOMEPAGE TIMELINE (scene for agents/player.js, story in agents/story-home.js).
   One unbroken camera move through one space. Time always runs the same way; what is out is how the systems keep it.
     clocks    four systems, four timelines, all heading the same way but skewed, crossing, and not agreeing on the present.
               One of them is badly out: it turns red
     question  the camera closes in on two of them: a payment and an agreement; which came first? Their own clocks put them
               in the wrong order
     line      the Clockchain line shoots in between those two on the real time of the live clock above. A breath, then one pulse
               goes out from it and pulls them in: they straighten, their clocks come right, the red is wiped off. The same two
               events fall into their true order and cross onto the line: the question has its answer. The other two systems,
               the faint timelines behind and the dust follow. From here on every clock beats together. Then the camera rises,
               and the same cards shrink into name tags. Nothing is swapped, nothing changes places in the order
     log       seen from the side and above: every system logs its events onto the line: green ring, timestamp, sealed by
               the next block
     world     the camera swings in low behind the line, a road through time; the faint timelines light up as more systems
     end       the whole record from above, still running. A light runs the length of the line as the last words appear
     logo      nothing closes up. The camera pushes on along the lines until the present has left the picture: what is left is the
               lines, all running the same way, and the Clockchain logo comes up over them, lifted by the same soft shadow as
               the cards. For the loop the lines leave one at a time, each running off after the present, the way time runs.
               The logo goes with the last of them: the stage is clear, and the opening begins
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

/* the four systems of Jeff's opening line. off: how far each one's own clock is out, in seconds. One is far worse than the rest */
const BAD = 1;
const SYS = [
  { x: -1.15, at: 0.05, off: 1.88,  name: 'Bank',     icon: 'bank' },
  { x: 1.15,  at: 0.35, off: -9.72, name: 'Law firm', icon: 'deal' },
  { x: 2.3,   at: 0.65, off: 3.62,  name: 'AI agent', icon: 'chip' },
  { x: -2.3,  at: 0.95, off: -0.95, name: 'Drone',    icon: 'drone' },
];
/* what they log once they are in line. The count carries on from the two events of the question */
const LOGS = [
  { T: 16.8, p: 2, noun: 'AI interaction', n: 3 },
  { T: 18.5, p: 3, noun: 'Decision', n: 4 },
];
const RUN = [[19.9, 0], [20.55, 1], [21.15, 2], [21.7, 3], [22.2, 0], [22.65, 1]];      /* then a steady run of smaller ones */
/* unnamed timelines: faint and just as skewed at first, they fall into line with the rest. The first six join later as systems.
   from: where each one starts out (x, y, yaw, pitch): the left ones far behind, the right ones below the picture */
const MORE = [-3.45, 3.45, -4.6, 4.6, -5.75, 5.75, -6.9, 6.9, -8.05, 8.05], JOIN = 6;
const FROM = [[-7, 3.0, 5, -6], [4.2, -3.6, -4, 5], [-9, -1.4, -6, 7], [5, -4.4, 5, -4], [-8, 0.6, 3, 9], [5.8, -4.8, 3, 6],
  [-12, 4.2, -4, 4], [6.8, -5.4, -3, -5], [-11, -3.6, 7, -5], [7.8, -6, 4, 4]];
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
let HIT = 0, WAVE = 0, RIGHT = 0;       /* the line lands; its pulse goes out; the clock that was out is right */
let hooks = [], lineMats = [], ACT = [], LABELS = [];
const viewHU = { value: 400 }, fogU = { value: new THREE.Vector2(100, 200) };
const F = { T: 0, z: 0, m: 0, end: 0, bad: 0, flat: 0, ok: 0, comet: 1e9, logo: 0, lab: 1 };  /* m: 0..1 the swing in behind the line; end: 0..1 the closing crane; bad: 0..1 red;
                                                    flat: 0..1 the rows around the line lie down beside it as the camera rises */
const sx = () => (SM ? 0.9 : 1);                 /* phone: the lanes draw in a little */
/* on a narrower stage the seconds draw closer, so all four events stay in view */
const sz = () => (SM ? clamp((0.63 * H - 24) / 7.4 / (W / 5.35), 0.5, 1) : clamp((clamp(1 - 300 / W, 0.46, 0.68) * W - 80) / 8 / (H / 6.5), 0.66, 1));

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
    const f = l.side, d = l.over || f, k = l.k ?? F.m, q = (i) => lerp(f[i], d[i], k), s = q(4);
    let x = ax + q(2) - q(0) * l.w * s, y = ay + q(3) - q(1) * l.h * s - (l.arc || 0) * Math.sin(Math.PI * Math.pow(k, 0.7));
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
.hm-ev{padding:4px 6px;border-radius:6px;background:var(--hm-plate);display:grid;gap:4px;}
.hm-n{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:500;line-height:1;letter-spacing:.04em;text-transform:uppercase;color:var(--fg);}
.hm-n b{font-weight:500;color:var(--hm-ink);}
.hm-n svg{width:12px;height:12px;stroke-width:2.2;color:var(--hm-ink);}
.hm-t{font-size:16px;line-height:1;color:var(--fg);}
.hm-t i{font-style:normal;color:var(--hm-ink);}
.hm-ev.own .hm-t{color:var(--fg-2);}
.hm-q{padding:10px 16px;border-radius:999px;background:var(--fg);color:var(--surface);font:400 16px/1 var(--f-body);letter-spacing:-.005em;}
.hm-q.g{background:var(--accent);color:#fff;font-weight:500;}
:root[data-variant="eclipse"] .hm-q.g{color:var(--bg);}
.hm-end{position:absolute;inset:0;opacity:0;will-change:opacity,transform;filter:drop-shadow(0 12px 13px color-mix(in oklab,var(--fg) 30%,transparent));}
:root[data-variant="eclipse"] .hm-end{filter:drop-shadow(0 13px 14px #000);}
.hm-end>*{position:absolute;top:0;left:0;}
.hm-end svg{display:block;fill:var(--brand-green,#00cc00);}
.hm-word{overflow:hidden;}
.hm-word img{display:block;max-width:none;height:100%;width:auto;}
.hm-ev.pre .hm-n b,.hm-ev.pre .hm-n svg{display:none;}
.hm-gap{font-size:13.5px;font-weight:500;line-height:1;color:var(--fg);padding:4px 6px;border-radius:6px;background:var(--hm-plate);}
.hm-md .hm-n{font-size:10.5px;gap:5px;}
.hm-md .hm-t{font-size:12px;}
.hm-md .hm-clock{font-size:17px;}
.hm-md .hm-tag{font-size:11px;padding:6px 9px 6px 8px;}
.hm-md .hm-card{--pt:7px;--qt:3px;--pr:14px;--qr:9px;--pl:7px;--ql:4px;--g:10px;--i:42px;--o:11px;--c:22px;}
.hm-sm .hm-card{--pt:6px;--qt:5px;--pr:10px;--qr:5px;--pl:6px;--ql:5px;--g:8px;--h:0px;--rd:12px;--sd:6px;--i:34px;--j:0px;--sv:20px;--tv:0px;--n:9px;--o:9px;--ls:.03em;--c:17px;--cg:4px;}
.hm-sm .hm-gap{font-size:11.5px;}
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

/* before Clockchain. Every timeline heads the same way, a little skewed (turn: yaw, pitch in degrees), at its own height, and
   some cross. p: where its own present sits; z above 0 is behind, below 0 ahead: the clocks do not agree on now.
   ask: the question: two of them close, the other two just outside the picture, above and below */
const SKEW = {
  wide: [
    { p: [-1.15, 0.6, -0.2], turn: [-3, 9] },
    { p: [1.15, -0.4, 1.5], turn: [6, -9] },
    { p: [2.3, -1.72, -0.5], turn: [-6, -4] },
    { p: [-2.3, 1.75, 0.5], turn: [4, -3] } ],
  phone: [
    { p: [-1.15, 0.85, -0.2], turn: [-3, 10] },
    { p: [1.15, -0.05, 1.1], turn: [6, -11] },
    { p: [2.3, -1.6, -0.6], turn: [-7, -6] },
    { p: [-2.3, 2.2, 0.3], turn: [4, -3] } ],
};
const ASK = {
  wide: [{ p: [-0.7, 1.05, -0.35], turn: [-3, 6] }, { p: [0.4, -1.0, 0.75], turn: [5, -7] }, { p: [1.6, -3.5, -0.6], turn: [-6, -9] }, { p: [-1.6, 3.4, 0.7], turn: [5, 8] }],
  phone: [{ p: [-0.7, 1.4, -0.3], turn: [-3, 5] }, { p: [0.4, -1.45, 0.6], turn: [5, -6] }, { p: [1.6, -4.7, -0.5], turn: [-6, -9] }, { p: [-1.6, 4.7, 0.6], turn: [5, 8] }],
};
/* in line: rows above and below the Clockchain line, which lie down beside it as the camera rises */
const ROW = { wide: [0.64, -0.64, -1.5, 1.52], phone: [0.8, -0.8, -2.05, 2.05] };
const eul = new THREE.Euler(0, 0, 0, 'YXZ'), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), ONE = new THREE.Quaternion();
const quat = (q, y, x) => q.setFromEuler(eul.set(RAD(x), RAD(y), 0));
const soft = (x) => x * x * x * (x * (6 * x - 15) + 10);
const PULL = [[0.88, 1.6], [0.88, 1.7], [1.3, 1.7], [1.45, 1.7]];     /* when the pulse takes hold of each one, and how long it takes */
const snap = (x) => soft(Math.pow(x, 0.62));        /* quick to go, slow to settle */
const pulled = (i) => { const [a, d] = PULL[i] || [1.1 + 0.07 * (i - 4), 2]; return snap(ramp(F.T, ST.line.s + a, ST.line.s + a + d)); };
/* how far a system's own clock is out at this moment */
const offNow = (e) => (e.off || 0) * (1 - (e.i === BAD ? eio(ramp(F.T, WAVE + 0.1, RIGHT - 0.05)) : pulled(e.i)));
const frac = (x) => ((x % 1) + 1) % 1;
const asked = () => eio(ramp(F.T, ST.question.s - 0.6, ST.question.s + 1.3));
/* place and turn system i for this moment: skewed, then the question, then pulled into line */
function placeSystem(e) {
  const { i, g } = e, T = F.T, k = pulled(i);
  if (k >= 1 && F.flat >= 1) { g.position.set(e.x, 0, F.z); g.quaternion.copy(ONE); return; }
  if (i > 3) {
    const f = FROM[i - 4], n = (i - 4) >> 1, up = SM ? 1.5 : 1, D = Math.min(T, HIT);
    g.position.set(f[0], f[1] * up + 0.12 * Math.sin(D * 0.5 + i), 0).lerp(pv.set(e.x, -Math.sign(e.x) * (2.2 + 0.75 * n) * (1 - F.flat), 0), k); g.position.z += F.z;
    quat(g.quaternion, f[2] + 1.2 * Math.sin(D * 0.4 + i), f[3]).slerp(ONE, k); return;
  }
  const v = SM ? 'phone' : 'wide', D = SKEW[v][i], A = ASK[v][i], a = asked(), c = 1 - 0.6 * a, d = Math.min(T, HIT);     /* d: the drifting stops dead when the line lands */
  g.position.set(D.p[0], D.p[1] + 0.12 * c * Math.sin(d * 0.8 + i * 2.3), D.p[2] + 0.24 * c * Math.sin(d * 0.6 + i * 1.7));
  quat(qA, D.turn[0] + 1.8 * Math.sin(d * 0.5 + i), D.turn[1] + 2.3 * Math.sin(d * 0.62 + i * 2));
  g.position.lerp(pv.set(A.p[0], A.p[1] + 0.05 * Math.sin(d * 0.8 + i * 3), A.p[2]), a); qA.slerp(quat(qB, ...A.turn), a);
  g.position.lerp(pv.set(e.x, ROW[v][i] * (1 - F.flat), 0), k); g.position.z += F.z;
  g.quaternion.copy(qA).slerp(ONE, k);
}
/* a point on a system's own timeline, t seconds of the story, in scene space */
const onLane = (e, t, out) => out.set(0, 0, F.T - t).applyQuaternion(e.g.quaternion).add(e.g.position);

function buildSystems() {
  const all = SYS.map((s) => ({ ...s, named: true })).concat(MORE.map((x, i) => ({ x, at: i < JOIN ? ST.world.s + 0.5 + i * 0.16 : 1e6 })));
  all.forEach((s, i) => {
    const g = new THREE.Group(); scene.add(g);
    const role = s.named ? 'ink' : 'fg3', lr = s.named ? 'lane' : 'line2';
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
    }
    if (s.named) {
      /* its own clock: ticks out of step with everyone else's, crossed so they show from any side. And its own traffic */
      const f = ((s.off % 1) + 1) % 1, tk = [], ev = []; let t = -30 + i * 0.37, n = i * 7;
      for (let k = -30; k < 18; k++) { const z = zT(k - f); tk.push(-0.09, 0, z, 0.09, 0, z, 0, -0.09, z, 0, 0.09, z); }
      e.evT = [];
      while (t < 17) { ev.push(0, 0, zT(t), 0, 0, zT(t + 0.002)); e.evT.push(t); t += [0.34, 0.9, 0.22, 0.61, 1.25, 0.28, 0.47, 0.75][n++ % 8]; }
      e.own = new THREE.Group(); g.add(e.own);
      e.ticks = mkSegs(tk, 'tickMajor', 1.1, { parent: e.own }); e.dots = mkSegs(ev, 'ink', 6.5, { parent: e.own, ro: 4 });
      if (i === BAD) {      /* its red lies over the line, so it can be wiped off along it, from the present back */
        e.rLane = mkLine([[0, 0, PAST], [0, 0, 0]], 'bad', 2.2, { reveal: true, parent: g, ro: 3 });
        e.rTicks = mkSegs(tk, 'bad', 1.2, { parent: e.own, ro: 4 }); e.rDots = mkSegs(ev, 'bad', 6.9, { parent: e.own, ro: 5 });
      }
      e.card = mkLabel('<span class="hm-ic">' + svg(s.icon) + '</span><span class="hm-cb"><span class="hm-cn">' + s.name + '</span><span class="hm-ct"></span></span>', i === BAD ? 'hm-card out' : 'hm-card');
      e.ct = e.card.el.querySelector('.hm-ct'); e.ic = e.card.el.querySelector('.hm-ic'); e.card.keepIn = true;
      e.f = f;
    }
    ACT.push(() => {
      const T = F.T, quiet = named(i), k = pulled(i), up = HEAD * F.m, a = ramp(T, s.at, s.at + 0.4);
      placeSystem(e);
      e.head.mesh.position.y = e.beat.mesh.position.y = up; e.stem.scale.y = Math.max(1e-3, up / HEAD);
      const vis = a * quiet * (s.named ? 1 : 0.9);
      /* the heartbeat: everyone beats when their own clock turns over a second. Out of step, until the clocks agree */
      const b = frac(CLOCK0 + T + offNow(e)), calm = i === BAD ? 1 - win(T, WAVE, RIGHT, 0.1, 0.1) : 1;
      if (e.card) { const t = 'scale(' + (1 + 0.09 * calm * Math.pow(1 - b, 3)).toFixed(3) + ')'; if (e._ic !== t) { e._ic = t; e.ic.style.transform = t; } }
      mark(e.head, vis, (0.4 + 0.6 * backOut(ramp(T, s.at, s.at + 0.45))) * (1 + 0.16 * calm * Math.pow(1 - b, 4)));
      const bb = ramp(b, 0, 0.62); mark(e.beat, vis * calm * ramp(T, s.at + 0.4, s.at + 0.6) * Math.pow(1 - bb, 1.5) * 0.85, 1 + 1.15 * eout(bb));
      show(e.stem, vis * F.m);
      reveal(e.lane, s.named ? PAST * ramp(T, s.at - 0.1, s.at + 1.3) : PAST);
      show(e.lane, s.named ? ramp(T, s.at - 0.15, s.at + 0.1) * lerp(quiet, 1, 0.35) : ramp(T, 0, 0.9) * (1 - 0.45 * asked() * (1 - k)));
      show(e.fut, vis * F.m * 0.9);
      if (!s.named) {
        const o = ramp(T, 0, 0.9) * (1 - 0.45 * asked());
        reveal(e.ext, 26 * (1 - k)); show(e.ext, k < 1 ? o : 0);
        e.far.position.z = (T * (0.5 + 0.06 * i)) % 9.2; show(e.far, o * 0.7 * (1 - ramp(k, 0.6, 1)));
        return;
      }
      const own = ramp(T, s.at + 0.2, s.at + 0.9) * (1 - ramp(k, 0.6, 1)) * quiet;
      e.own.position.z = T;
      const fk = frac(CLOCK0 + s.off), ticksTo = (t) => 2 * clamp(Math.floor(t + fk) + 31, 0, 48);      /* its ticks fall where its clock turns over */
      e.ticks.position.z = fk - e.f; e.ticks.geometry.instanceCount = ticksTo(T); show(e.ticks, own);
      let n = 0; while (n < e.evT.length && e.evT[n] <= T) n++;
      e.dots.geometry.instanceCount = n; e.dots.material.linewidth = SM ? 4.6 : 6.5; show(e.dots, own * 0.8);
      if (i === BAD) {
        const on = ramp(T, 5.2, 5.32), w = 17 * sine(ramp(T, WAVE + 0.05, RIGHT));      /* w: how far back the red has been wiped off */
        const left = T < RIGHT ? on : 0; let j = 0; while (j < e.evT.length && e.evT[j] <= T - w) j++;
        reveal(e.rLane, PAST - w); show(e.rLane, left);
        e.rTicks.position.z = e.ticks.position.z; e.rTicks.geometry.instanceCount = ticksTo(T - w); show(e.rTicks, left * 0.8);
        e.rDots.geometry.instanceCount = j; e.rDots.material.linewidth = e.dots.material.linewidth + 0.4; show(e.rDots, left);
        e.head.u.uB.value.copy(PAL.ink).lerp(PAL.bad, F.bad).lerp(PAL.accent, F.ok); e.head.u.uH.value.copy(e.head.u.uB.value); e.beat.u.uB.value.copy(e.head.u.uB.value);
      }
      /* one card from start to end: name and clock beside the system's own present. Once in line the clock is right, and as the
         camera rises the card shrinks into a name tag (--m) */
      const l = e.card, m = eio(ramp(F.flat, 0.02, 0.76));
      if (l._m !== m) { l._m = m; l.el.style.setProperty('--m', m.toFixed(4)); l.w = 0; }
      onLane(e, T, l.p); l.p.y += up;
      pv.copy(l.p); pv.x *= sx(); pv.z *= sz(); const d = pv.distanceTo(cam.position), low = i === 1 || i === 2;
      const size = lerp(clamp(Math.pow((SM ? 14 : 11) / d, 0.9), 0.7, 1.2), 1, m) * (1 + 0.05 * (i === BAD ? F.ok : 0));
      l.side = SM ? [0.5, lerp(low ? 0 : 1, 1, m), 0, lerp(low ? 15 : -15, -14, m), size] : [0, 0.5, 20, 0, size];
      l.keepIn = Math.max(i < 2 ? 1 : 1 - asked(), ramp(k, 0.55, 1)) * (1 - F.m);
      l.a = ramp(T, s.at + 0.1, s.at + 0.5) * (1 - ramp(F.end, 0.01, 0.2));
      const zi = String(100 - Math.round(d * 2)); if (l._z !== zi) { l._z = zi; l.el.style.zIndex = zi; }
      txt(e.ct, hms(CLOCK0 + T + offNow(e)));
    });
  });
}
/* fine dust, so the space around the drifting systems has depth. It too is drawn onto the timelines, and gone into them */
function buildDust() {
  const N = 420, from = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) from.push([(rnd() - 0.5) * 30, (rnd() - 0.5) * 11, 8 - rnd() * 48, rnd()]);
  const d = mkSegs(from.flatMap(([x, y, z]) => [x, y, z, x, y, z - 0.01]), 'dust', 2.2, { ro: 0 });
  const buf = d.geometry.attributes.instanceStart.data, xs = [0, ...SYS.map((s) => s.x), ...MORE].sort((a, b) => a - b); let was = 0;
  ACT.push(() => {
    const x0 = WAVE, u = ramp(F.T, x0, x0 + 2.1), v = SM ? 'phone' : 'wide';
    show(d, ramp(F.T, 0, 0.8) * (1 - ramp(u, 0.55, 1)) * 0.75);
    if (u === was || (u >= 1 && was >= 1)) return; was = u;
    from.forEach(([x, y, z, q], i) => {
      const k = snap(ramp(u, q * 0.25, 0.75 + q * 0.25)), tx = xs[Math.min(xs.length - 1, Math.floor(((x + 15) / 30) * xs.length))];
      const j = SYS.findIndex((s) => s.x === tx), n = MORE.indexOf(tx);
      const ty = (tx === 0 ? 0 : j >= 0 ? ROW[v][j] : -Math.sign(tx) * (2.2 + 0.75 * (n >> 1))) * (1 - F.flat);
      const a = buf.array, o = i * 6; a[o] = a[o + 3] = lerp(x, tx, k); a[o + 1] = a[o + 4] = lerp(y, ty, k);
    });
    buf.needsUpdate = true;
  });
}
/* while the question is asked, the two systems it is not about are just out of the picture, and their lines are faint */
function named(i) {
  if (i !== 2 && i !== 3) return 1;
  return 1 - 0.7 * win(F.T, ST.question.s - 0.4, ST.line.s + PULL[i][0] + 0.4, 0.9, 0.5);
}

/* the question: two events, each stamped by its own clock. Asked which came first, their clocks give the wrong answer.
   When the line lands the same two fall into their true order and cross onto it: each has one time now, and the answer is plain */
const vA = new V3(), vB = new V3();
function buildQuestion() {
  const q = ST.question.s, l0 = ST.line.s, N = 32;
  const ev = [{ p: 0, T: q + 0.5, noun: 'Payment', d: 1, n: 1, go: l0 + 1.2 }, { p: 1, T: q + 1.5, noun: 'Agreement', d: -1, n: 2, go: l0 + 1.7 }].map((o) => {
    const g = P[o.p].g;
    const m = mkMark({ px: 19, border: 3, b: 'ink', ro: 13, parent: g });
    const span = mkLine([[0, 0, -1], [0, 0, 1]], 'ink', 2, { dash: [0.09, 0.09], ro: 3, parent: g });
    const c = 0.13, caps = mkSegs([-1, 1].flatMap((z) => [-c, 0, z, c, 0, z, 0, -c, z, 0, c, z]), 'ink', 2, { ro: 3, parent: g });
    const arc = mkLine(Array.from({ length: N + 1 }, (_, i) => [0, 0, i]), null, 1.8, { ro: 6 });
    const dot = mkMark({ px: 9, border: 5, f: 'accent', halo: 5, ro: 14, minS: 0.7 });
    const ring = mkMark({ px: 17, border: 2.6, halo: 5, ro: 13 });
    const rip = mkMark({ px: 17, border: 1.6, fA: 0, ro: 3 });
    const l = mkLabel('<span class="hm-n"><b>' + o.n + '</b>' + o.noun + svg('check') + '</span><span class="hm-t"><span></span><i></i></span>', o.p === BAD ? 'hm-ev pre out' : 'hm-ev pre own');
    l.ck = l.el.querySelector('svg'); l.hs = l.el.querySelector('.hm-t span'); l.ms = l.el.querySelector('.hm-t i'); l.el.style.zIndex = 101;
    own(arc, P[o.p].cut);
    return { ...o, m, span, caps, arc, dot, ring, rip, l, land: o.go + 0.5, buf: arc.geometry.attributes.instanceStart.data };
  });
  const mid = ((ev[0].T + ev[1].T) / 2) - 0.15, ask = q + 1.8, say = q + 3.3, flip = HIT + 0.75;
  const pills = [mkLabel('Which came first?', 'hm-q'), mkLabel('Their clocks say: the agreement', 'hm-q'), mkLabel('Payment came first', 'hm-q g')];
  pills.forEach((l) => { l.el.style.zIndex = 102; });
  const gap = mkLabel('', 'hm-gap'); gap.keepIn = true;
  ACT.push(() => {
    const T = F.T;
    /* each could sit anywhere in its span, so the two keep trading places. Then they settle the way their clocks have it:
       the agreement first. The line puts them right */
    const amp = eio(ramp(T, ask - 0.1, ask + 0.7)) * 0.95, ph = (T - ask) * 2.5;
    const sB = eio(ramp(T, say - 0.15, say + 0.5)), sC = eio(ramp(T, HIT + 0.05, HIT + 0.65)), len = (amp + 0.16) * (1 - sC);
    ev.forEach((e) => {
      const S = P[e.p];
      if (e.p === BAD) [e.span.material.color, e.caps.material.color, e.m.u.uB.value, e.m.u.uH.value].forEach((c) => c.copy(PAL.ink).lerp(PAL.bad, F.bad));
      const on = ramp(T, e.T, e.T + 0.35), base = lerp(e.T, mid, amp / 0.95);
      const t = lerp(lerp(base + e.d * amp * Math.sin(ph), mid + e.d * 0.55, sB), e.T, sC);
      const fl = ramp(T, e.go, e.land), u = sine(fl), k = ramp(T, e.land + 0.2, e.land + 1.2), landed = T >= e.land;
      const near = lerp(1, ramp(cam.position.z - zT(e.T) * sz(), 3.2, 6), F.m * (1 - F.end));
      e.m.mesh.position.set(0, 0, T - t);
      mark(e.m, on * near * lerp(1, 0.55, k), (0.35 + 0.65 * backOut(on)) * lerp(1, 0.68, eio(fl)));
      [e.span, e.caps].forEach((s) => { s.position.z = T - mid; s.scale.z = Math.max(0.01, len); show(s, ramp(T, ask, ask + 0.5) * 0.8 * (len > 0.02 ? 1 : 0)); });
      /* across to the line, in an arc from wherever its own timeline is at this moment */
      onLane(S, t, vA); vB.set(0, 0, zT(e.T));
      const h = lerp(0.3, 0.35 + 0.24 * Math.abs(S.x), F.flat);
      const at = (x, out) => { out.copy(vA).lerp(vB, x); out.y += h * 4 * x * (1 - x); return out; };
      if (T >= e.go) {
        const a = e.buf.array;
        for (let i = 0; i <= N; i++) { at(i / N, pv); if (i < N) a.set([pv.x, pv.y, pv.z], i * 6); if (i) a.set([pv.x, pv.y, pv.z], i * 6 - 3); }
        e.buf.needsUpdate = true;
      }
      e.arc.geometry.instanceCount = Math.ceil(N * u); e.arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); e.arc.material.linewidth = lerp(1.8, 1.1, k);
      show(e.arc, (u > 0 ? 1 : 0) * near * lerp(1, 0.7, k) * (1 - F.end));
      at(u, e.dot.mesh.position); mark(e.dot, win(T, e.go - 0.05, e.land + 0.12, 0.1, 0.15));
      e.ring.mesh.position.copy(vB); e.rip.mesh.position.copy(vB);
      const r = ramp(T, e.land - 0.06, e.land + 0.32), w = ramp(T, e.land, e.land + 1);
      mark(e.ring, r * near, (0.35 + 0.65 * backOut(r)) * (1 + 0.5 * Math.exp(-Math.pow((F.comet - e.T) * 1.6, 2))));
      mark(e.rip, w > 0 && w < 1 ? (1 - w) * 0.8 * near : 0, lerp(1, 5.5, eout(w)));
      /* one label all the way: its own stamp winds to the time on the line as it crosses */
      const l = e.l, s1 = e.p === 0 ? -1 : 1, s0 = SM ? lerp(-s1, s1, eio(ramp(T, HIT + 0.1, HIT + 0.6))) : s1, eu = eio(fl);      /* on a phone it starts on the inside, where the cards are not, and makes room when the line comes */
      l.p.copy(u > 0 ? e.dot.mesh.position : vA); l.side = [0.5, lerp(0.5 - s0 / 2, 0.5 - s1 / 2, eu), 0, lerp(s0 * 17, s1 * (SM ? 12 : 25), eu), 1];
      l.a = ramp(T, e.T + 0.1, e.T + 0.4) * (1 - ramp(T, l0 + 4.2, l0 + 4.8)); l.keepIn = landed ? 0 : 1; l.edge = landed ? (SM ? [36, 70] : [56, 120]) : null;
      txt(l.hs, hms(CLOCK0 + e.T + SYS[e.p].off * (1 - u))); txt(l.ms, landed ? ms3(CLOCK0 + e.T) : '');
      if (l._pre !== !landed) { l._pre = !landed; l.el.classList.toggle('pre', !landed); if (e.p !== BAD) l.el.classList.toggle('own', !landed); l.w = 0; }
      const sl = sealAt(e.land); l.ck.style.opacity = ramp(T, sl, sl + 0.25).toFixed(2);
    });
    /* the question sits between the two. Once they are on the line it moves along to sit on the line after them, as the answer */
    const g2 = eio(ramp(T, HIT + 0.1, HIT + 0.8)), sc = W < 900 ? 1 : 1.2, s2 = SM ? 0.76 : sc;
    const now = (vB.set(0, 0, F.z * sz()).project(cam).x + 1) * 0.5 * W - (SM ? 13 : 20);      /* it never covers the present */
    onLane(P[0], mid, vA); onLane(P[1], mid, vB); vA.lerp(vB, 0.5).lerp(vB.set(0, 0, zT(ev[1].T)), g2);
    const shown = [ramp(T, ask + 0.1, ask + 0.5) * (1 - ramp(T, say, say + 0.3)), ramp(T, say, say + 0.3) * (1 - ramp(T, flip, flip + 0.3)),
      ramp(T, flip, flip + 0.3) * (1 - ramp(T, l0 + 4.2, l0 + 4.8))];
    pills.forEach((l, i) => { l.p.copy(vA); l.side = [0.5, 0.5, 0, 0, sc]; l.over = [0, 0.5, SM ? 18 : 24, 0, s2]; l.k = g2; l.maxR = g2 > 0 ? [now, g2 * (1 - F.flat)] : null; l.a = shown[i]; l.keepIn = i < 2 ? 1 : 0; l.edge = i < 2 ? null : [20, 90]; });
    /* how far apart the two clocks are: it counts down as they come right */
    gap.p.copy(P[0].g.position).lerp(P[1].g.position, 0.5);
    txt(gap.el, Math.max(1, Math.round(Math.abs(offNow(P[0]) - offNow(P[1])))) + ' s apart');
    const ge = eio(ramp(T, l0 + 0.1, HIT));      /* out of the way of the name on the line */
    gap.side = SM ? [1, 0.5, 8, 27, 1] : W < 1000 ? [ge, 0.5, lerp(34, -16, ge), -31 * ge, 1] : [0, 0.5, 34, 30 * ge, 1]; gap.a = (SM ? ramp(T, ask + 1.5, ask + 1.9) : ramp(T, ask - 0.5, ask - 0.1)) * (1 - ramp(T, RIGHT - 0.3, RIGHT + 0.05));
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
    const run = SM ? 9 : 13, len = u > 0 ? T - TA0 - run * (1 - u) : 0;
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
    tag.p.set(0, 0, F.z); clk.p.copy(tag.p); let away = 0;
    clk.keepIn = 1 - F.m;
    if (SM) {      /* a phone: beside the present while the systems stand in rows, above it once they are columns */
      const f = F.flat, mixed = (a, b) => a.map((v, i) => lerp(v, b[i], f));
      tag.side = mixed([0, 1, 17, -1, 1], [0.5, 1, 0, -74, 1]); clk.side = mixed([0, 0, 15, 1, 1], [0.5, 1, 0, -54, 1]);
      const out = 36 * Math.sin(Math.PI * f); tag.side[2] += out; clk.side[2] += out;
    } else if (W < 1000) {      /* narrow: name over clock while the answer is given, so the present can sit further right */
      const l = ST.line.s, f = eio(ramp(T, l + 3.4, l + 4));
      tag.side = [0, lerp(1, 0.5, f), lerp(18, 20, f), 0, lerp(0.9, 1, f)]; clk.side = T < l + 4.4 ? [0, 0, 16, 0, 0.9] : LINE.row[1];
      away = ramp(T, l + 3.2, l + 3.5) * (1 - ramp(T, l + 5, l + 5.3));      /* the clock steps aside while the camera moves, and comes back beside the name */
    }
    tag.a = clk.a = ramp(T, HIT + 0.12, HIT + 0.45); clk.a *= 1 - away;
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

/* logging: the event happens on the system's lane, crosses to the line and lands as a green ring with its time */
function buildLogs() {
  const list = LOGS.map((l) => ({ ...l, big: true })).concat(RUN.map(([T, p]) => ({ T, p })));
  let t = ST.world.s + 0.9;
  for (let i = 0; t < ST.logo.s - 1.1; i++) { list.push({ T: t, p: ORDER[i % ORDER.length] }); t += GAPS[i % GAPS.length]; }
  list.forEach((o) => {
    const e = P[o.p], g = new THREE.Group(); g.position.z = zT(o.T); scene.add(g);
    const N = 32, lift = 0.35 + 0.24 * Math.abs(e.x), pts = [];
    for (let i = 0; i <= N; i++) { const s = i / N; pts.push([e.x * (1 - s), lift * 4 * s * (1 - s), 0]); }
    const arc = mkLine(pts, null, 1.8, { parent: g, ro: 6 });
    const src = mkMark({ px: o.big ? 13 : 9, border: 2.2, b: e.named ? 'ink' : 'fg3', parent: g, ro: 9 }); src.mesh.position.x = e.x; own(arc, e.cut); own(src.mesh, e.cut);
    const dot = mkMark({ px: 9, border: 5, f: 'accent', halo: 5, parent: g, ro: 14, minS: 0.7 });
    const ring = mkMark({ px: o.big ? 17 : 13.5, border: 2.6, halo: o.big ? 5 : 3.5, parent: g, ro: 13 });
    const rip = mkMark({ px: 17, border: 1.6, fA: 0, parent: g, ro: 3 });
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
      arc.geometry.instanceCount = Math.ceil(N * u); arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); arc.material.linewidth = lerp(1.8, 1.1, k);
      show(arc, (u > 0 ? 1 : 0) * near * lerp(1, 0.7, k) * (o.big ? 1 - F.end : 1));
      dot.mesh.position.set(e.x * (1 - u), lift * 4 * u * (1 - u), 0);
      mark(dot, win(T, go - 0.05, land + 0.12, 0.1, 0.15));
      const r = ramp(T, land - 0.06, land + 0.32);
      mark(ring, r * near, (0.35 + 0.65 * backOut(r)) * (1 + 0.5 * Math.exp(-Math.pow((F.comet - o.T) * 1.6, 2))));
      const w = ramp(T, land, land + 1);
      mark(rip, w > 0 && w < 1 ? (1 - w) * 0.8 * near : 0, lerp(1, o.big ? 5.5 : 3.4, eout(w)));
      if (!l) return;
      l.p.set(0, 0, g.position.z); l.keepIn = !SM;
      /* away from the lane it came from, so nothing crosses the text */
      l.side = SM ? (e.x < 0 ? [0, 0.5, 20, o.n === 4 ? 15 : 0, 1] : [1, 0.5, -20, 0, 1])
        : sz() < 1 ? (e.x < 0 ? [0, 0, 8, 10, 1] : [1, 1, -8, -10, 1])
          : (e.x < 0 ? [0.5, 0, 0, 24, 1] : [1, 1, -8, -18, 1]);
      l.a = ramp(T, land + (SM ? 0.4 : 0), land + (SM ? 0.7 : 0.3)) * (1 - ramp(T, ST.world.s + 0.2, ST.world.s + 0.8));
      const sl = sealAt(land); l.ck.style.opacity = ramp(T, sl, sl + 0.25).toFixed(2);
      if (l._rev !== stampRev) { l._rev = stampRev; l.hs.textContent = hms(CLOCK0 + o.T); l.ms.textContent = ms3(CLOCK0 + o.T); }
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
   CAMERA: it rides the present, in one unbroken move from the side of the timelines to behind them. x, y, zo: what it looks at
   (zo: how far behind the present); az 90 is side-on, time running left to right; az 0 is straight behind, time running away
   ===================================================================================== */
function poses() {
  const asp = W / H, need = (w) => w / (2 * Math.tan(RAD(cam.fov / 2)) * asp);       /* distance that shows w units across */
  if (SM) {
    const wd = Math.max(12, need(6)), ed = Math.max(25, need(12));
    return {
      open: { x: 0, y: 0.35, zo: 0.75, dist: need(6.1), el: 9, az: 82, fn: 0.85, ff: 2.6 }, open2: { az: 74, zo: 0.6 },
      ask: { x: 0, y: 0, zo: 0.85, dist: need(5.2), el: 7, az: 76 }, ask2: { az: 72, zo: 0.75 }, hold: { az: 69, zo: 1.5, dist: need(7.2) }, hold2: { az: 66 },
      log: { x: 0, y: 0, zo: 1.75, dist: need(5.9), el: 56, az: 14 }, log2: { az: 10, el: 54 },
      world: { x: 0, y: 0.35, zo: -1.2, dist: wd, el: 25, az: 8, fn: 0.9, ff: 3 }, world2: { az: 9 },
      end: { x: 0.6, y: 1.1, zo: 4.6, dist: ed, el: 44, az: 22, fn: 1.35, ff: 2.3 }, end2: { az: 28, el: 41 },
      out: { x: 0, y: 2.3, zo: 15, dist: ed * 0.5, el: 30, az: 48, fn: 1.2, ff: 3 }, out2: { zo: 15.7, dist: ed * 0.46, az: 50 },
    };
  }
  const n = clamp((W - 560) / 560), r = clamp((W - 720) / 320), wd = Math.max(8.6, need(10)), ed = Math.max(20, need(25));      /* n, r: 0 small tablet, 1 desktop */
  /* the answer: the present far enough right, and far enough back, that the two events stay in view beside it for a while */
  const fp = W < 1000 ? clamp(1 - 150 / W, 0.7, 0.8) : 0.75, hd = Math.max(lerp(9.8, 9.2, n), need(8.4 * sz() / (fp - 0.09))), hz = (fp - 0.5) * hd / need(1);
  return {
    open: { x: 0, y: 0, zo: lerp(-1, 3.1, Math.pow(n, 0.6)), dist: 12.4, el: 12.5, az: 54, fn: 0.85, ff: 2.7 }, open2: { az: 68, dist: 10.8, el: 11, zo: lerp(-1.4, 3.1, Math.pow(n, 0.8)) },
    ask: { x: 0, y: 0, zo: lerp(0.4, 1.8, n), dist: lerp(9.8, 9.2, n), el: 9, az: 74 }, ask2: { az: 71.5 }, hold: { az: 69, el: 9.5, zo: hz, dist: hd }, hold2: { az: 67, el: 10.5 },
    log: { x: lerp(1.2, 0, r), y: 0, zo: lerp(1.6, 2.7, r), dist: lerp(10.6, 9.3, r) + 3.4 * r * (1 - r), el: lerp(41, 33, r), az: lerp(45, 59, r) }, log2: { az: lerp(41, 54, r), y: lerp(0, -0.22, r), zo: lerp(1.6, 3.1, r), dist: lerp(10.8, 10.2, r) + 3.4 * r * (1 - r) },
    world: { x: 0, y: 0.6, zo: -0.6, dist: wd * 1.12, el: 12.5, az: 13, fn: 1, ff: 3.4 }, world2: { az: 9, dist: wd, el: 11 },
    end: { x: 0, y: 0.9, zo: 7.2, dist: ed, el: 33, az: 56, fn: 1.5, ff: 2.6 }, end2: { az: 58 },
    /* on along the lines: the present leaves the picture ahead, and the lines fill it */
    out: { y: lerp(2.85, 2.1, n), zo: 17, dist: ed * 0.46, el: 27, az: 52, fn: 1.3, ff: 3.2 }, out2: { zo: 17.8, dist: ed * 0.42, az: 51 },
  };
}
let KEYS = null;
function cameraPath() {
  const q = ST.question.s, l = ST.line.s, w = ST.world.s, e = ST.end.s, P0 = poses(); let last = {};
  KEYS = [['open', 0], ['open2', q - 1], ['ask', q + 1.6], ['ask2', l - 0.1], ['hold', l + 2.3], ['hold2', l + 3.5], ['log', l + 5], ['log2', w - 0.3], ['world', w + 2.5],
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
  const az = RAD(p.az), el = RAD(p.el), z = F.z * sz() + p.zo;
  cam.position.set(p.x + p.dist * Math.sin(az) * Math.cos(el), p.y + p.dist * Math.sin(el), z + p.dist * Math.cos(az) * Math.cos(el));
  cam.lookAt(p.x, p.y, z); cam.updateMatrixWorld();
  fogU.value.set(p.dist * p.fn, p.dist * p.ff); scene.fog.near = fogU.value.x; scene.fog.far = fogU.value.y;
}

/* where the names and the Clockchain clock sit */
function layout() {
  const M = SM ? 46 : clamp(W * 0.07, 58, 84), q = M / MK.h, lw = (MK.x + MK.w) * q, bx = (W - lw) / 2, by = (H - M) / 2;
  LOGO.svg.style.cssText = 'left:' + bx + 'px;top:' + by + 'px;width:' + M + 'px;height:' + M + 'px;';
  LOGO.word.style.cssText = 'left:' + (bx + MK.x * q) + 'px;top:' + by + 'px;width:' + MK.w * q + 'px;height:' + M + 'px;'; LOGO.img.style.marginLeft = -MK.x * q + 'px';
  P.filter((e) => e.named).forEach((e) => { e.card.over = [0.5, 1, 0, !SM && W < 700 && Math.abs(e.x) > 2 ? -44 : -15, SM ? 1 : 0.94]; e.card.arc = SM ? 0 : e.i % 2 ? 42 : 18; });
  LINE.tag.arc = SM ? 0 : 84; LINE.clk.arc = SM ? 0 : 50; LINE.tag.el.style.zIndex = LINE.clk.el.style.zIndex = 99;
  if (SM) return;
  LINE.row = [[0, 0.5, 20, 0, 1], [0, 0.5, 20 + LINE.tag.el.offsetWidth + 12, 0, 1]];      /* name, then clock, along the line */
  LINE.tag.side = LINE.row[0]; LINE.clk.side = LINE.row[1];
}

/* =====================================================================================
   CONTRACT (see agents/player.js)
   ===================================================================================== */
export default {
  async init(ctx) {
    C = ctx.colors; W = Math.max(1, ctx.w); H = Math.max(1, ctx.h); SM = W < 560;
    let acc = 0; ctx.story.steps.forEach((s) => { ST[s.id] = { s: acc, d: s.dur }; acc += s.dur; }); TOTAL = acc;
    HIT = ST.line.s + 0.62; WAVE = HIT + 0.2; RIGHT = ST.line.s + 2.15;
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
    buildDust(); buildSystems(); buildQuestion(); buildLine(); buildLogs(); buildLogo(); exits();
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
      CLOCK0 = Math.floor(wall() - T) + 0.45; stampRev++;
    }
    F.T = T; F.z = zT(T);
    F.m = eio(ramp(T, ST.world.s, ST.world.s + 2.4)); F.end = eio(ramp(T, ST.end.s - 0.4, ST.end.s + 1.8));
    F.bad = ramp(T, 5.2, 5.32) * (1 - ramp(T, RIGHT - 0.08, RIGHT)); F.ok = ramp(T, RIGHT - 0.08, RIGHT) * (1 - ramp(T, RIGHT + 0.3, RIGHT + 0.95));
    F.flat = soft(ramp(T, ST.line.s + 2.45, ST.line.s + 4.55));
    if (root._r !== F.bad) { root._r = F.bad; root.style.setProperty('--r', F.bad.toFixed(3)); }
    if (root._ok !== F.ok) { root._ok = F.ok; root.style.setProperty('--ok', F.ok.toFixed(3)); }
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
    scene.scale.set(sx(), 1, sz());
    R.setSize(W, H, false); viewHU.value = H;
    cam.aspect = W / H; cam.updateProjectionMatrix();
    lineMats.forEach((m) => m.resolution.set(W, H));
    LABELS.forEach((l) => { l.w = 0; });
    layout(); cameraPath();
  },
  theme(colors) { C = colors; PAL = derive(colors); hooks.forEach((f) => f()); scene.fog.color.copy(PAL.surface); }
};
