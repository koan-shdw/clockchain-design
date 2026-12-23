/* HOMEPAGE TIMELINE (scene for anim/player.js, story in agents/story-home.js).
   What it says: things happen on many systems, each with its own clock, so nobody can prove which came first. Clockchain is
   one clock that everyone shares and anyone can check: put everything on it and the order is proven.
   One unbroken shot. One thing happens at a time, words appear where the eye already is, and the question that is asked
   is answered by the same four events:
     clocks    four systems arrive on the four things Jeff's sentence names, each running its own way by its own clock, and each
               does its one thing: a payment, a contract, an AI interaction, a decision. You watch them happen, in that order.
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
   Drawn with the shared kit (anim/kit.js): the lines, the marks, the fade into the distance and every label (tags, chips,
   names, times, numbers) are the same as the agent animations', which are the established design. */
import { THREE, V3, RAD, clamp, ramp, lerp, eio, eout, sine, backOut, win, txt, IC, QUAD, css, createKit } from '../anim/kit.js?v=1';

/* the stage, the lines, the marks, the distance fade and the label styles are the shared kit's */
const K = createKit();
const { hooks, mkLine, mkSegs, mkMark, markA, show, reveal } = K;

/* ---------- world: one unit of depth is one second ---------- */
const HEAD = 0.8;                       /* marker height once the view has depth */
const TA0 = -46, TA1 = 72;              /* the drawn stretch of time, story seconds */
const zT = (T) => -T;
const X = 0.25;                         /* half width of the ledger */

/* the four systems of Jeff's opening line, and the one thing each of them does. at: when it arrives, on its own words;
   ev: how long after that the thing happens. off: how far its own clock is out, in seconds. One is far worse than the rest */
const BAD = 1;
const SYS = [
  { x: -1.15, at: 0.3, ev: 0.65, off: 2.6,  name: 'Bank',     does: 'Payment' },
  { x: 1.15,  at: 1.3, ev: 0.58, off: -9.7, name: 'Law firm', does: 'Contract' },
  { x: 2.3,   at: 2.3, ev: 0.74, off: 3.4,  name: 'AI agent', does: 'AI interaction' },
  { x: -2.3,  at: 3.3, ev: 0.61, off: -2.9, name: 'Drone',    does: 'Decision' },
];
/* the systems that join later, named after the industries on the site. Faint at first, and running their own way like the rest.
   FROM: where each one is five seconds in (x, y) and the way it runs (sideways and up, per second) */
const MORE = [-3.45, 3.45, -4.6, 4.6, -5.75, 5.75, -6.9, 6.9, -8.05, 8.05], JOIN = 8;
const NAMES = ['Healthcare', 'Energy', 'Supply chain', 'Telecom', 'Government', 'Media', 'Aerospace', 'Identity'];
const FROM = [[-7, 3.0, -0.087, -0.105], [4.2, -3.6, 0.07, 0.087], [-9, -1.4, 0.105, 0.123], [5, -4.4, -0.087, -0.07], [-8, 0.6, -0.052, 0.158], [5.8, -4.8, -0.052, 0.105],
  [-12, 4.2, 0.07, 0.07], [6.8, -5.4, 0.052, -0.087], [-11, -3.6, -0.122, -0.087], [7.8, -6, -0.07, 0.07]];
const ORDER = [4, 1, 7, 10, 2, 0, 5, 11, 3, 6, 9, 1, 8, 2, 4, 10, 0, 7, 3, 5, 11, 2, 6, 1, 8, 0, 9, 3];
const GAPS = [0.27, 0.19, 0.32, 0.22, 0.29, 0.18, 0.25];

/* ---------- state ---------- */
let R, scene, cam, root, layer, W = 1, H = 1, SM = false, C = null, PAL = {}, ST = {}, TOTAL = 35;
/* the moments of the story, set in init: the red clock; the question, and the answer their own clocks give; the line lands,
   its pulse goes out, the clock that was out is right; the four cross onto the line; the camera lets go of them */
let RED = 0, ASK = 0, CLAIM = 0, HIT = 0, WAVE = 0, RIGHT = 0, GO = 0, REL = 0, ANCH = 0;
const ACT = [], LABELS = [];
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

/* ---------- this scene's own colours, on top of the kit's ---------- */
const OWN = (mix, col, c) => ({
  dust: mix(c.fg3, c.surface, c.dark ? 0.35 : 0.3),
  faint: mix(c.line2, c.fg3, c.dark ? 0.2 : 0.25),
});
/* marks, at this scene's distances: the camera stands further off than in the agent animations */
const mk = (q) => mkMark({ ref: 12, minS: 0.5, radius: 3.5, ...(q.halo ? { soft: 'dark', haloA: [0.13, 0.2] } : null), ...q });
const mw = new V3();
function mark(k, a, s = 1) {
  const c = k.cut; if (c && c.constant < 1e8 && a > 0 && k.mesh.getWorldPosition(mw).z > c.constant) a = 0;      /* the loop: gone with the line it sits on */
  markA(k, a, s);
}

/* ---------- labels: the kit's tags, chips, names and times, placed by hand.
   side / over: [ax, ay, ox, oy, scale]: which point of the label sits on the anchor, and the offset in px. The two blend
   as the camera swings in behind the line; arc: how far the label rises on the way, so it clears what it passes. ---------- */
const pv = new V3();
function mkLabel(html, cls) {
  const el = document.createElement('div'); el.className = 'ck-o hm-l ' + cls; el.innerHTML = html; layer.appendChild(el);
  const l = { el, p: new V3(), side: [0, 0.5, 0, 0, 1], over: null, a: 0, w: 0, h: 0, k: null };
  LABELS.push(l); return l;
}
function placeLabels() {
  let gs = 1;      /* out of room on the right: the name tags go a little smaller, all of them alike, rather than back over what they name */
  for (const l of LABELS) {
    let a = l.a * F.lab; l._a = 0; if (a < 0.01) continue;
    pv.copy(l.p); pv.x *= sx(); pv.z *= sz(); pv.project(cam); const ax = (pv.x + 1) * 0.5 * W, ay = (1 - pv.y) * 0.5 * H;
    if (l.edge) { a *= ramp(Math.min(ax, W - ax, ay, H - ay), l.edge[0], l.edge[1]); if (a < 0.01) continue; }      /* gone before the edge of the stage cuts it */
    if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
    const f = l.side, d = l.over || f, k = l.k ?? F.m, q = (i) => lerp(f[i], d[i], k), arc = (l.arc || 0) * Math.sin(Math.PI * Math.pow(k, 0.7));
    l._a = a; l._q = [q(0), q(1), ax + q(2), ay + q(3) - arc, q(4)];
    if (l.fit && l.keepIn) { const s = q(4), x = ax + q(2) - q(0) * l.w * s; if (x + l.w * s > W - 8) gs = Math.min(gs, Math.max(l.fit, (W - 8 - x) / (l.w * s))); }
  }
  for (const l of LABELS) {
    if (!l._a) continue;
    const [q0, q1, bx, by, q4] = l._q, s = l.fit && l.keepIn ? q4 * gs : q4, w = l.w * s, h = l.h * s;
    let x = bx - q0 * w, y = by - q1 * h;
    if (l.maxR) x = lerp(x, Math.min(x, l.maxR[0] - w), l.maxR[1] * (l.maxR[2] ? 1 - ramp(y, l.maxR[2], l.maxR[2] + 18) : 1));      /* kept clear of something to its right (down to [2], if given) */
    if (l.keepIn) { const j = +l.keepIn; x = lerp(x, clamp(x, 8, W - 8 - w), j); y = lerp(y, clamp(y, 8, H - 8 - h), j); }      /* 0..1 */
    if (l.edge) { l._a *= lerp(ramp(Math.min(x, W - x - w, y, H - y - h), -4, 8), 1, clamp(+l.keepIn || 0)); if (l._a < 0.01) l._a = 0; }      /* nor is any of it cut */
    l._x = x; l._y = y; l._w = w; l._h = h; l._s = s;
  }
  for (const l of LABELS) {
    let a = l._a;
    if (a && l.shy) {      /* a quiet one gives way where a name tag stands over it */
      let o = 0;
      for (const m of LABELS) if (m.solid && m._a > 0.3) o = Math.max(o, Math.min(Math.min(l._x + l._w, m._x + m._w) - Math.max(l._x, m._x), Math.min(l._y + l._h, m._y + m._h) - Math.max(l._y, m._y)));
      a *= 1 - ramp(o, 1, 9); if (a < 0.01) a = 0;
    }
    const op = a.toFixed(3);
    if (l._op !== op) { l._op = op; l.el.style.opacity = op; l.el.style.visibility = a ? 'visible' : 'hidden'; }
    if (!a) continue;
    const tr = 'translate(' + l._x.toFixed(1) + 'px,' + l._y.toFixed(1) + 'px)' + (l._s === 1 ? '' : ' scale(' + l._s.toFixed(3) + ')');
    if (l._tr !== tr) { l._tr = tr; l.el.style.transform = tr; }
  }
}

/* this scene's own label styles; the shared ones (.ck-) are the kit's */
const CSS = `
.hm-root{--r:0;--ok:0;}
.hm-layer{inset:0;}
.hm-l{white-space:nowrap;opacity:0;visibility:hidden;transform-origin:0 0;}
/* a system: the kit's name tag, with its own clock in it while the clocks are the subject. --m 1: the name alone */
.hm-sys{--m:0;--k:calc(1 - var(--m));}
.hm-sys>b{transform-origin:50% 50%;}
.hm-sys .ck-t{overflow:hidden;max-width:calc(var(--k) * 5.6em);margin-left:calc(var(--k) * 3px - var(--m) * 7px);opacity:calc(1 - 1.7 * var(--m));letter-spacing:0;text-transform:none;}
/* the clock that is out: --r runs 0..1 as it turns red, --ok as it comes right */
.hm-sys.out{border-color:color-mix(in oklab,var(--accent) calc(var(--ok)*60%),color-mix(in oklab,var(--ck-red) calc(var(--r)*60%),var(--line-2)));}
.hm-sys.out>b{background:color-mix(in oklab,var(--accent) calc(var(--ok)*100%),color-mix(in oklab,var(--ck-red) calc(var(--r)*100%),var(--fg)));}
.hm-sys.out .ck-t{color:color-mix(in oklab,var(--ck-ink) calc(var(--ok)*100%),color-mix(in oklab,var(--ck-red-ink) calc(var(--r)*100%),var(--fg)));}
/* a system that joins later: quieter */
.hm-x{color:var(--fg-2);}
.hm-x>b{background:var(--fg-3);}
/* something that happened: its place in the order (.ck-eq), and its name over its time (.ck-node). Not green until it is on the line */
.hm-ev{display:flex;align-items:center;gap:6px;}
.hm-ev .ck-eq{flex:none;transform-origin:50% 50%;}
.hm-ev[data-st="0"] .ck-eq{display:none;}
.hm-ev .ck-n{display:flex;align-items:center;gap:5px;}
.ck-o.hm-ev .ck-n svg{width:10px;height:10px;stroke-width:2.4;}
.hm-ev.pre .ck-n{color:var(--fg-2);}
.hm-ev.pre .ck-n svg{display:none;}
.hm-ev.pre.out .ck-t{color:color-mix(in oklab,var(--ck-red-ink) calc(var(--r)*100%),var(--fg));}
/* the present: left of it once the view has depth, as in the agent animations */
.hm-now{align-items:flex-start;}
.hm-now.lf{align-items:flex-end;}
.hm-end{position:absolute;inset:0;opacity:0;will-change:opacity,transform;filter:drop-shadow(0 12px 13px color-mix(in oklab,var(--fg) 30%,transparent));}
:root[data-variant="eclipse"] .hm-end{filter:drop-shadow(0 13px 14px #000);}
.hm-end>*{position:absolute;top:0;left:0;}
.hm-end svg{display:block;fill:var(--brand-green,#00cc00);}
.hm-word{overflow:hidden;}
.hm-word img{display:block;max-width:none;height:100%;width:auto;}
.ck-sm .hm-ev{gap:4px;}
.ck-sm .hm-ev .ck-eq{width:18px;height:18px;font-size:11px;}
.ck-sm .hm-ev.pre .ck-t{display:none;}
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
    e.head = mk({ shape: 1, px: s.named ? 15 : 12, border: 2, b: role, core: 0.42, parent: g, ro: 12 });
    e.lane = mkLine([[0, 0, 0], [0, 0, PAST]], lr, s.named ? 1.25 : 1, { reveal: true, parent: g });
    e.fut = mkLine([[0, 0, 0], [0, 0, -14]], 'laneFut', 1, { parent: g });
    e.beat = mk({ shape: 1, px: s.named ? 15 : 12, border: 1.5, fA: 0, b: role, parent: g, ro: 11 });
    P.push(e);
    if (!s.named) {      /* no present of its own to show yet: it runs on ahead, and draws back as it falls into line */
      e.ext = mkLine([[0, 0, 0], [0, 0, -26]], lr, 1, { reveal: true, parent: g });
      const arr = []; let z = -40; for (let n = i; z < 60; n++) { arr.push(0, 0, z, 0, 0, z + 0.002); z += [1.7, 3.1, 0.8, 2.4, 1.2][n % 5]; }
      e.far = mkSegs(arr, 'dust', 4, { parent: g });
      if (s.name) { e.tag = mkLabel('<b></b>' + s.name, 'ck-tag hm-x'); e.tag.shy = true; }
    }
    if (s.named) {
      /* its own clock: ticks out of step with everyone else's, crossed so they show from any side */
      const f = ((s.off % 1) + 1) % 1, tk = [];
      for (let k = -30; k < 18; k++) { const z = zT(k - f); tk.push(-0.09, 0, z, 0.09, 0, z, 0, -0.09, z, 0, 0.09, z); }
      e.own = new THREE.Group(); g.add(e.own);
      e.ticks = mkSegs(tk, 'tickMajor', 1, { parent: e.own });
      if (i === BAD) {      /* its red lies over the line, so it can be wiped off along it, from the present back */
        e.rLane = mkLine([[0, 0, PAST], [0, 0, 0]], 'red', 2, { reveal: true, parent: g, ro: 3 });
        e.rTicks = mkSegs(tk, 'red', 1, { parent: e.own, ro: 4 });
      }
      /* its name tag, as an agent's, with its own clock in it */
      e.card = mkLabel('<b></b>' + s.name + '<span class="ck-t"></span>', 'ck-tag hm-sys' + (i === BAD ? ' out' : ''));
      e.ct = e.card.el.querySelector('.ck-t'); e.ic = e.card.el.querySelector('b'); e.card.solid = true;
      e.f = f;
    }
    ACT.push(() => {
      const T = F.T, k = pulled(i), up = HEAD * F.m, a = ramp(T, s.at, s.at + 0.4);
      placeSystem(e);
      e.head.mesh.position.y = e.beat.mesh.position.y = up; e.stem.scale.y = Math.max(1e-3, up / HEAD);
      const vis = a * (s.named ? 1 : 0.9);
      /* the heartbeat: everyone beats when their own clock turns over a second. Out of step, until the clocks agree */
      const b = frac(CLOCK0 + T + offNow(e)), calm = i === BAD ? 1 - win(T, WAVE, RIGHT, 0.1, 0.1) : 1;
      if (e.card) { const t = 'scale(' + (1 + 0.3 * calm * Math.pow(1 - b, 3)).toFixed(3) + ')'; if (e._ic !== t) { e._ic = t; e.ic.style.transform = t; } }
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
          const l = e.tag; l.p.copy(g.position); l.p.y += up; l.side = l.over = [0.5, 1, 0, (SM ? -9 : -13) - (((i - 4) >> 1) % 2 ? (SM ? 21 : 27) : 0), 1];      /* every other one higher: they stand close */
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
        e.head.u.uB.value.copy(PAL.ink).lerp(PAL.red, F.bad).lerp(PAL.accent, F.ok); e.head.u.uC.value.copy(e.head.u.uB.value); e.head.u.uH.value.copy(e.head.u.uB.value); e.beat.u.uB.value.copy(e.head.u.uB.value);
      }
      /* one tag from start to end: name and clock beside the system's own present (a phone: over it, or under it). Once in
         line the clock is right, and as the camera rises the clock goes out of the tag (--m) and the name stays */
      const l = e.card, m = eio(ramp(F.flat, 0.02, 0.76));
      if (l._m !== m) { l._m = m; l.el.style.setProperty('--m', m.toFixed(4)); l.w = 0; }
      onLane(e, T, l.p); l.p.y += up;
      pv.copy(l.p); pv.x *= sx(); pv.z *= sz(); const d = pv.distanceTo(cam.position), low = i === 1 || i === 2;
      const size = 1 + 0.06 * (i === BAD ? F.ok : 0);
      l.side = SM ? [0.5, lerp(low ? 0 : 1, 1, m), 0, lerp(low ? 12 : -12, Math.abs(s.x) > 2 ? -47 : -14, m), size]      /* the outer two higher: they stand close */
        : [lerp(0, s.x < 0 ? 1 : 0, m), 0.5, lerp(14, s.x < 0 ? -16 : 16, m), 0, size];      /* as names, each on its own side of the line */
      l.keepIn = 1 - F.m; l.fit = SM ? 0 : 0.74; l.maxR = i === 3 ? (SM ? [W - 114, 1, 62] : [W - 114, 1 - F.flat]) : null;      /* the top one keeps clear of the two buttons */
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
    o.m = mk({ px: 15, border: 2.5, b: 'ink', ro: 13, parent: S.g });
    o.arc = mkLine(Array.from({ length: N + 1 }, (_, i) => [0, 0, i]), null, 1.5, { ro: 6 });
    o.dot = mk({ px: 7, border: 3.5, f: 'accent', halo: 5, soft: true, haloA: [0.25, 0.4], ro: 14, minS: 0.7 });
    o.ring = mk({ px: 19, border: 2.5, halo: 6, ro: 13 });
    o.rip = mk({ px: 19, border: 1.5, fA: 0, ro: 3 });
    const l = o.l = mkLabel('<b class="ck-eq"></b><span class="ck-node"><span class="ck-n">' + o.noun + IC.check + '</span><span class="ck-t"><span></span><i></i></span></span>', o.p === BAD ? 'hm-ev pre out' : 'hm-ev pre');
    l.no = l.el.querySelector('b'); l.ck = l.el.querySelector('svg'); l.hs = l.el.querySelector('.ck-t span'); l.ms = l.el.querySelector('.ck-t i'); l.el.style.zIndex = 101; l.k = 0;
    own(o.arc, S.cut);
    o.buf = o.arc.geometry.attributes.instanceStart.data;
    o.go = GO + 0.4 * (o.n - 1); o.land = o.go + 0.45; o.claim = CLAIM + 0.25 + 0.17 * (o.c - 1);
  });
  const first = [...EV].sort((a, b) => a.c - b.c)[0], last = EV[EV.length - 1];
  /* the words, as the kit's chips: dark for the question, outlined for what their clocks say, green for Clockchain's */
  const pills = [mkLabel('Which came first?', 'ck-chip ink'), mkLabel('Their clocks say: the ' + first.noun.toLowerCase(), 'ck-chip out'),
    mkLabel('Clockchain: one clock everyone can verify', 'ck-chip'), mkLabel(IC.check + EV[0].noun + ' came first', 'ck-chip')];
  pills.forEach((l) => { l.el.style.zIndex = 102; l.k = 0; });
  const mid = (EV[0].T + last.T) / 2;
  ACT.push(() => {
    const T = F.T, lab = LAB[SM ? 'phone' : 'wide'];
    EV.forEach((o) => {
      const S = P[o.p], l = o.l;
      if (o.p === BAD) { o.m.u.uB.value.copy(PAL.ink).lerp(PAL.red, F.bad); o.m.u.uH.value.copy(o.m.u.uB.value); }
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
      o.arc.geometry.instanceCount = Math.ceil(N * u); o.arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); o.arc.material.linewidth = lerp(1.5, 1, k);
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
      if (l._st !== st) { l._st = st; l.el.dataset.st = st; l.no.textContent = st === 2 ? o.n : st === 1 ? o.c : ''; l.no.className = 'ck-eq ' + (st === 2 ? 'g' : 'ink'); l.el.classList.toggle('pre', st < 2); l.w = 0; }
      const pop = 'scale(' + (st ? 0.3 + 0.7 * backOut(ramp(T, t0, t0 + 0.3)) : 1).toFixed(3) + ')'; if (l._pop !== pop) { l._pop = pop; l.no.style.transform = pop; }
      /* its own stamp winds to the time on the line as it crosses */
      txt(l.hs, hms(CLOCK0 + o.T + SYS[o.p].off * (1 - u))); txt(l.ms, landed ? ms3(CLOCK0 + o.T) : '');
      l.ck.style.opacity = ramp(T, sl, sl + 0.25).toFixed(2);
    });
    /* the words, each where the eye already is. The question, and the answer their clocks give: in the middle of the four.
       What Clockchain is: on its line, where it has just landed. And, once the last of the four is sealed, the answer: on the
       line beside them (a phone: under them) */
    const ans = Math.max(sealAt(last.land), last.land + 0.15) + 0.05, sc = 1;
    const t = [[ASK, CLAIM - 0.3, CLAIM], [CLAIM, ST.line.s - 0.2, ST.line.s + 0.1], [HIT + 0.15, GO - 0.4, GO - 0.1], [ans, REL + (SM ? 0.1 : 1), REL + (SM ? 0.55 : 1.6)]];
    pills.forEach((l, i) => {
      const [a, b, c] = t[i], s = sc * (0.82 + 0.18 * backOut(ramp(T, a, a + 0.38)));
      l.a = ramp(T, a, a + 0.3) * (1 - ramp(T, b, c)); l.keepIn = 1; l.edge = null;
      if (i < 2) { l.p.set(0, 0, zT(SM ? ANCH + (0.5 - VIEW.fx) * W / VIEW.v : mid)); l.side = [0.5, 0.5, 0, 0, s]; }
      else if (i === 2) { l.p.set(0, 0, zT(HIT)); l.side = [1, 0.5, SM ? -16 : -20, 0, s]; }
      else {      /* beside them if there is room before the present, else under them */
        if (SM || VIEW.v < 25.4) { l.p.set(0, 0, zT(mid)); l.side = [0.5, 0, SM ? -12 : 0, SM ? 56 : 68, s]; } else { l.p.set(0, 0, zT(last.T)); l.side = [0, 0.5, 26, 0, s]; }
        if (T > REL) { l.keepIn = 0; l.edge = [20, 90]; }
      }
    });
  });
}

/* the Clockchain line: real time, a tick every second, a block closed every second */
function buildLine() {
  const t0 = ST.line.s + 0.1, tl = GO + 0.25;
  const axis = mkLine([[0, 0, zT(TA0)], [0, 0, zT(TA1)]], 'axis', 1, { reveal: true });
  const trail = mkLine([[0, 0, zT(TA0)], [0, 0, zT(TA1)]], 'accent', 2, { reveal: true, ro: 4 });
  const beat = new THREE.Group(); scene.add(beat);        /* everything that sits on whole seconds of the live clock */
  const mi = [], ma = [], bl = [];
  for (let k = TA0; k < TA1; k++) {
    ma.push(-0.15, 0, zT(k), 0.15, 0, zT(k)); bl.push(-X, 0, zT(k), X, 0, zT(k));
    for (let j = 1; j < 4; j++) mi.push(-0.06, 0, zT(k + j / 4), 0.06, 0, zT(k + j / 4));
  }
  const ticks = mkSegs(ma, 'tickMajor', 1, { parent: beat }), minor = mkSegs(mi, 'tick', 1, { parent: beat });
  const blocks = mkSegs(bl, 'ledger', 1, { parent: beat, ro: 2 });
  const rails = [-X, X].map((x) => mkLine([[x, 0, zT(TA0)], [x, 0, zT(TA1)]], 'ledger', 1, { parent: beat, reveal: true, ro: 2 }));
  const quad = () => { const m = new THREE.Mesh(QUAD, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: true }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 0; m.frustumCulled = false; hooks.push(() => m.material.color.copy(PAL.accent)); scene.add(m); return m; };
  const fill = quad(), flash = quad();
  const cur = mk({ px: 18, border: 2.5, halo: 6, haloA: [0.14, 0.24], ro: 15, minS: 0.7 }), pulse = mk({ px: 18, border: 1.5, fA: 0, ro: 11, minS: 0.7 });
  /* the present, labelled as in the agent animations: Clockchain's name over its running time */
  const nowL = mkLabel('<span class="ck-n">Clockchain</span><span class="ck-t"><span></span><i></i></span>', 'ck-cur hm-now');
  const cs = nowL.el.querySelector('.ck-t span'), cm = nowL.el.querySelector('.ck-t i');
  const wave = mk({ px: 20, border: 3, fA: 0, ro: 3, minS: 1 });      /* the pulse: square to the eye, centred on the present */
  /* a pulse of light that runs along the line: a bright tip and a tail */
  const tip = mk({ px: 11, border: 6, f: 'accent', halo: 7, soft: true, haloA: [0.25, 0.4], ro: 16, minS: 0.8 });
  const tail = [[3.4, 3.4], [1.9, 4.6], [0.8, 6]].map(([n, w]) => { const l = mkLine([[0, 0, 0], [0, 0, 1]], 'accent', w, { ro: 5, split: 0 }); l.userData.n = n; return l; });
  /* the block that has just closed: its edges are drawn round from the back, and meet at the front */
  const lock = [-1, 1].map((d) => mkLine([[0, 0, 1], [d * X, 0, 1], [d * X, 0, 0.5], [d * X, 0, 0], [0, 0, 0]], 'accent', 2.5, { reveal: true, ro: 5 }));
  LINE.now = nowL; nowL.el.style.zIndex = 99; nowL.solid = true;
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
    lock.forEach((o) => { o.material.linewidth = lerp(2.5, 1.5, F.end); o.position.set(0, 0, zT(sealed)); reveal(o, (1 + 2 * X) * sine(ramp(since, 0, 0.32))); show(o, la * (1 - ramp(since, 0.4, 0.95))); });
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
    /* its name over its time, from the moment the line lands. Side-on it stands over the line, just ahead of the present
       (a phone: over the present); once the view has depth it stands to the left of the present, as in the agent animations */
    nowL.p.set(0, 0, F.z); nowL.keepIn = 1 - F.end; nowL.maxR = SM ? [W - 114, F.open * (1 - F.m)] : null; nowL.edge = F.end > 0.5 ? [30, 80] : null;      /* at the end the present leaves the picture: it goes before the edge cuts it */
    const e2 = F.end, up2 = [0.5, 1, 0, SM ? -14 : -18, 1];      /* over it for the closing view, where the record runs in from the left */
    nowL.side = SM ? [0.5, 1, 0, lerp(-15, -54, F.open), 1] : [0, 1, 13, -8, 1];      /* a phone: clear above the name tags once they stand round the present */ nowL.over = (SM ? [1, 0.5, -13, 0, 1] : [1, 0.5, -17, 0, 1]).map((v, i) => lerp(v, up2[i], e2));
    const lf = F.m > 0.5 && e2 < 0.5; if (nowL._lf !== lf) { nowL._lf = lf; nowL.el.classList.toggle('lf', lf); }
    nowL.a = ramp(T, HIT + 0.12, HIT + 0.45);
    if (SM) nowL.a *= 1 - win(T, GO - 0.4, REL + 2.9, 0.3, 0.5);      /* a phone: it makes room while the four are given their times */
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
    const arc = mkLine(pts, null, 1.5, { parent: g, ro: 6 });
    const src = mk({ px: 7, border: 2, b: e.named ? 'ink' : 'fg3', parent: g, ro: 9 }); src.mesh.position.x = e.x; own(arc, e.cut); own(src.mesh, e.cut);
    const dot = mk({ px: 7, border: 3.5, f: 'accent', halo: 5, soft: true, haloA: [0.25, 0.4], parent: g, ro: 14, minS: 0.7 });
    const ring = mk({ px: 13, border: 2.5, halo: 4, parent: g, ro: 13 });
    const rip = mk({ px: 15, border: 1.5, fA: 0, parent: g, ro: 3 });
    const go = o.T + 0.1, land = go + 0.5;
    ACT.push(() => {
      const T = F.T; g.visible = T >= o.T; if (!g.visible) return;
      const near = lerp(1, ramp(cam.position.z - g.position.z * sz(), 3.2, 6), F.m * (1 - F.end));   /* thin out what slides past the camera */
      const on = ramp(T, o.T, o.T + 0.3), u = sine(ramp(T, go, land)), k = ramp(T, land + 0.2, land + 1.2);
      mark(src, on * near * lerp(1, 0.55, k), 0.4 + 0.6 * backOut(on));
      arc.geometry.instanceCount = Math.ceil(N * u); arc.material.color.copy(PAL.accent).lerp(PAL.accentRec, k); arc.material.linewidth = lerp(1.5, 1, k);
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
  VIEW.v = SM ? 14.5 : clamp(W / 40, 14.5, 27);
  /* as far right as leaves room, when the camera lets go, for the name tags that stand to the right of the present */
  VIEW.fx = SM ? 0.33 : clamp(Math.min(lerp(0.3, 0.385, n), (W - 298 - (REL - ANCH) * VIEW.v) / W), 0.2, 0.5);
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
  F.pose = p; F.look = z;
}
/* the fade into the distance, as in the agent animations: where the lines run on out of the picture they have gone into the
   surface before the edge of the stage cuts them. Fitted to each view: it begins just beyond the furthest thing that matters
   (the systems and the present), and is complete where the Clockchain line leaves the stage, or at the pose's own distance
   when the line runs to the horizon inside the picture */
const fwd = new V3(0, 0, -1), fp = new V3(), fq = new V3();
function fade(p, z) {
  const dep = (v) => -fq.copy(v).applyMatrix4(cam.matrixWorldInverse).z;
  let far = p.dist * p.ff, near = p.dist * p.fn;
  const out = K.exitDepth(fp.set(0, 0, z), fwd, 160);
  if (out < far) {
    let sub = dep(fp.set(0, 0, F.z * sz()));
    for (const e of P) if (e.named && F.T > e.at) { e.head.mesh.getWorldPosition(fp); sub = Math.max(sub, dep(fp)); }
    far = Math.max(out * 0.97, sub + 2.2); near = Math.min(Math.max(sub + 0.35, far * 0.72), far - 1.6);
  }
  if (F.fogN == null || !F.cont) { F.fogN = near; F.fogF = far; } else { const k = 1 - Math.exp(-F.dt * 6); F.fogN = lerp(F.fogN, near, k); F.fogF = lerp(F.fogF, far, k); }
  K.fog(F.fogN, F.fogF);
}

/* where the logo and the names sit */
function layout() {
  const M = SM ? 46 : clamp(W * 0.07, 58, 84), q = M / MK.h, lw = (MK.x + MK.w) * q, bx = (W - lw) / 2, by = (H - M) / 2;
  LOGO.svg.style.cssText = 'left:' + bx + 'px;top:' + by + 'px;width:' + M + 'px;height:' + M + 'px;';
  LOGO.word.style.cssText = 'left:' + (bx + MK.x * q) + 'px;top:' + by + 'px;width:' + MK.w * q + 'px;height:' + M + 'px;'; LOGO.img.style.marginLeft = -MK.x * q + 'px';
  P.filter((e) => e.named).forEach((e) => { e.card.over = [0.5, 1, 0, Math.abs(e.x) > 2 && W < 920 ? (SM ? -34 : -42) : -15, 1]; e.card.arc = SM ? 0 : e.i % 2 ? 42 : 18; });
  LINE.now.arc = SM ? 0 : 40;
}

/* =====================================================================================
   CONTRACT (see anim/player.js)
   ===================================================================================== */
export default {
  async init(ctx) {
    C = ctx.colors; W = Math.max(1, ctx.w); H = Math.max(1, ctx.h); SM = W < 560;
    let acc = 0; ctx.story.steps.forEach((s) => { ST[s.id] = { s: acc, d: s.dur }; acc += s.dur; }); TOTAL = acc;
    /* one thing at a time: the line lands; it says what it is; the pulse, and everyone falls into line; the four cross over */
    RED = 5; ASK = ST.question.s + 0.2; CLAIM = ASK + 1.5; ANCH = SYS[0].at + SYS[0].ev;
    HIT = ST.line.s + 0.75; WAVE = HIT + 0.75; RIGHT = WAVE + 1.4; GO = WAVE + 1.9; REL = ST.log.s;
    K.mount(ctx, { cls: 'hm-root', labels: false, clip: true }); css('hm-style', CSS);
    ({ R, scene, cam, root } = K);
    layer = document.createElement('div'); layer.className = 'ck-lay hm-layer'; root.appendChild(layer);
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
    F.cont = s.dt > 0 && s.dt < 0.25 && T >= F.T && T - F.T < 0.3; F.dt = s.dt || 0;      /* plain playback, not a seek or a freeze */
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
    fade(F.pose, F.look);      /* once everything is in its place for this moment: a still picture is right from its first frame */
    placeLabels();
    const ga = ramp(T, 0, 0.4).toFixed(3);      /* the loop needs no fade at the end: the lines have left, one by one */
    if (root._ga !== ga) { root._ga = ga; root.style.opacity = ga; }
    R.render(scene, cam);
  },
  resize(w, h) {
    K.resize(w, h); ({ W, H, SM } = K);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    LABELS.forEach((l) => { l.w = 0; });
    cameraPath(); ways(); layout();
  },
  theme(colors) { K.theme(colors, OWN, (p) => { C = colors; PAL = p; }); }
};
