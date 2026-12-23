/* CLOCKCHAIN ANIMATION KIT: the one shared resource for every animation on the site.
   The look is the Agent Handshake / Agent Contract animation's (agents/scene-a.js), which is the established design.
   Every animation draws from this file, so they cannot drift apart:
     the homepage timeline     agents/scene-home.js
     Agent Handshake/Contract  agents/scene-a.js
     Clockchain Shadow         shadow-page/scene.js
   What is here:
     maths       clamp, ramp, lerp, the easings, win
     palette     the colours every animation draws with, made from the site tokens only
     the stage   renderer, camera, the label layer, sizes, theme
     lines       hairlines with screen-space widths, drawn on by a reveal
     marks       ring nodes and square markers, crisp at any size
     the fade    everything goes into the surface colour with distance: lines, marks and labels alike
     labels      one vocabulary of tags, chips, cards, names, times and numbers (the .ck- classes below)
     icons       the small stroke icons
   The player (the stage frame, pause and start-again, the progress ruler, the caption) is anim/player.js + anim/player.css.
   A scene adds only what is its own: its story, its camera, and the few label styles nobody else uses. */
import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';

THREE.ColorManagement.enabled = false;   /* site hex colours in, the same hex out (CSS-like blending) */
export { THREE, CSS2DObject };
export const V3 = THREE.Vector3;
export const RAD = THREE.MathUtils.degToRad;

/* ---------- maths ---------- */
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eout = (x) => 1 - Math.pow(1 - x, 3);
export const sine = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
/* a little past the end and back; c: how far past */
export const backOut = (x, c = 1.9) => 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
/* on between a and b, fading in over fi and out over fo */
export const win = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));
export const r2 = (x) => String(Math.round(x * 100) / 100);

/* ---------- small DOM helpers: write only when the value changes ---------- */
export function sty(el, prop, v) { if (el['_' + prop] !== v) { el['_' + prop] = v; el.style[prop] = v; } }
export function txt(el, v) { if (el._v !== v) { el._v = v; el.textContent = v; } }

/* ---------- time as text ---------- */
const two = (n) => String(n).padStart(2, '0');
/* seconds of the day -> ['hh:mm:ss', 'mmm'] */
export function clockParts(sec) {
  const msT = Math.round(sec * 1000), d = 86400000, m = ((msT % d) + d) % d;
  const s = Math.floor(m / 1000);
  return [two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60), String(m - s * 1000).padStart(3, '0')];
}
/* a time the way every animation writes one: hh:mm:ss in the text colour, the milliseconds in green */
export const timeHTML = (sec) => { const [h, m] = clockParts(sec); return '<span class="ck-t">' + h + '<i>.' + m + '</i></span>'; };

/* ---------- palette (from the site tokens only) ---------- */
export function palette(c, more) {
  const col = (x) => new THREE.Color(x);
  const mix = (a, b, k) => col(a).lerp(col(b), k);
  const p = {
    accent: col(c.accent), ink: col(c.fg), fg2: col(c.fg2), fg3: col(c.fg3), surface: col(c.surface),
    line: col(c.line), line2: col(c.line2),
    axis: mix(c.line2, c.fg3, c.dark ? 0.35 : 0.42),
    tick: mix(c.line2, c.line, 0.15),
    tickMajor: mix(c.line2, c.fg3, c.dark ? 0.4 : 0.48),
    lane: mix(c.fg3, c.surface, c.dark ? 0.32 : 0.28),
    laneFut: mix(c.line, c.line2, 0.6),
    ledger: mix(c.line2, c.accent, c.dark ? 0.26 : 0.3),
    accentRec: mix(c.accent, c.surface, c.dark ? 0.5 : 0.48),
    inkRec: mix(c.line2, c.fg3, c.dark ? 0.35 : 0.3),
    session: mix(c.fg3, c.surface, c.dark ? 0.15 : 0.1),
    red: col('#e5484d'),
  };
  return more ? Object.assign(p, more(mix, col, c)) : p;
}

/* ---------- icons (16 x 16, stroke only) ---------- */
const ic = (d) => '<svg viewBox="0 0 16 16" aria-hidden="true">' + d + '</svg>';
export const IC = {
  check: ic('<path d="M3.2 8.6l3 3 6.6-7.2"/>'),
  x: ic('<path d="M4 4l8 8M12 4l-8 8"/>'),
  key: ic('<circle cx="4.9" cy="8" r="2.7"/><path d="M7.6 8h6.2M11.6 8v2.3M13.8 8v1.7"/>'),
  lock: ic('<rect x="3" y="7.2" width="10" height="6.8" rx="1.6"/><path class="sh" d="M5.3 7.2V5.3a2.7 2.7 0 0 1 5.4 0v1.9"/>'),
  doc: ic('<path d="M4 1.8h5.4L12.4 4.8v9.4H4z"/><path d="M9.2 1.8v3.2h3.2M6 8.4h4.4M6 10.8h3"/>'),
  link: ic('<path d="M6.6 9.4l2.8-2.8M5.4 7.4L4 8.8a2.4 2.4 0 0 0 3.4 3.4l1.4-1.4M10.6 8.6L12 7.2a2.4 2.4 0 0 0-3.4-3.4L7.2 5.2"/>'),
  ret: ic('<path d="M4.5 2.5v6.2a2 2 0 0 0 2 2h6"/>'),
  bank: ic('<path d="M2.4 6.3 8 2.7l5.6 3.6zM4.2 8.2v3.6M8 8.2v3.6M11.8 8.2v3.6M2.4 13.6h11.2"/>'),
  deal: ic('<path d="M3.6 1.9h5.6l3.2 3.2v9H3.6zM9 1.9v3.4h3.4M5.6 10.9c.8-1.7 1.4-1.7 1.5-.3.1 1.2.8 1 1.3.1.4-.7.9-.5 2 .1"/>'),
  chip: ic('<rect x="4" y="4" width="8" height="8" rx="1.8"/><path d="M6.4 1.8V4M9.6 1.8V4M6.4 12v2.2M9.6 12v2.2M1.8 6.4H4M1.8 9.6H4M12 6.4h2.2M12 9.6h2.2"/>'),
  drone: ic('<circle cx="3.7" cy="4" r="2"/><circle cx="12.3" cy="4" r="2"/><circle cx="3.7" cy="12" r="2"/><circle cx="12.3" cy="12" r="2"/><path d="M5.2 5.4l5.6 5.2M10.8 5.4l-5.6 5.2"/>'),
};

/* ---------- the label vocabulary: HTML in the site fonts, styled by the site variables ----------
   Names and numbers are the mono face, small capitals, widely spaced. Green is Clockchain's: its name, what it has
   verified, the milliseconds of a time. Everything sits on the surface colour with a hairline border or a soft plate.
     .ck-tag    a party's name tag: square bullet + name      .g  Clockchain's own
     .ck-chip   a small filled pill: a fact about a message   .ink dark  .out outlined  .red wrong
     .ck-cap    an outlined pill                              .m  matched
     .ck-card   a card: .ck-k kicker, .ck-row lines
     .ck-node   a record on the line: .ck-n name (green) over .ck-t time      .big the ones that matter most
     .ck-cur    the present: name over the running time
     .ck-n      a name      .ck-t  a time (its <i> the milliseconds)
     .ck-tk     a tick's time on the axis      .ck-lab / .ck-ch  a quiet name for a place or a part
     .ck-eq     a round mark with one character: = or an order number  .ink by a party's own clock  .g on the line
   Where a label sits around its point: .ck-r right, .ck-lf left, .ck-u above, .ck-d below, .ck-c on it (and the further ones). */
const CSS = `
.ck-root{position:absolute;inset:0;pointer-events:none;overflow:hidden;
  --ck-ink:color-mix(in oklab,var(--accent) 64%,black);
  --ck-chip:color-mix(in oklab,var(--accent) 11%,var(--surface));
  --ck-plate:color-mix(in srgb,var(--surface) 94%,transparent);
  --ck-red:#e5484d;--ck-red-ink:#c4363b;--ck-red-soft:color-mix(in oklab,#e5484d 12%,var(--surface));}
:root[data-variant="eclipse"] .ck-root{--ck-ink:var(--accent);--ck-chip:color-mix(in oklab,var(--accent) 16%,var(--surface));
  --ck-red-ink:#ff8084;--ck-red-soft:color-mix(in oklab,#e5484d 22%,var(--surface));}
.ck-root>canvas{position:absolute;inset:0;}
.ck-lay{position:absolute;top:0;left:0;pointer-events:none;}
.ck-o{position:absolute;top:0;left:0;}
.ck-o svg,.ck-card svg{width:12px;height:12px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}
.ck-r{transform:translate(calc(50% + 14px),0);}
.ck-lf{transform:translate(calc(-50% - 14px),0);text-align:right;}
.ck-u{transform:translate(0,calc(-50% - 17px));}
.ck-u2{transform:translate(var(--sx,0px),calc(-50% - 50px));}
.ck-u3{transform:translate(var(--sx,0px),calc(-50% - 72px));}
.ck-rr{transform:translate(calc(50% + 78px),calc(50% - 60px));}
.ck-d{transform:translate(0,calc(50% + 15px));}
.ck-c{transform:none;}
.ck-ur{transform:translate(calc(50% + 6px),calc(-50% - 50px));}

.ck-n{display:block;font:500 9.5px/1.2 var(--f-mono);letter-spacing:.13em;text-transform:uppercase;color:var(--fg-2);white-space:nowrap;}
.ck-t{display:block;font:400 11px/1.2 var(--f-mono);letter-spacing:.01em;color:var(--fg);white-space:nowrap;font-variant-numeric:tabular-nums;}
.ck-t i{font-style:normal;color:var(--ck-ink);}
.ck-node{display:flex;flex-direction:column;gap:3px;padding:3px 6px;border-radius:6px;background:var(--ck-plate);}
.ck-node .ck-n{color:var(--ck-ink);}
.ck-node.big{background:var(--surface);}
.ck-node.big .ck-n{font-weight:600;}
.ck-cur{display:flex;flex-direction:column;gap:3px;align-items:flex-end;padding:3px 6px;border-radius:6px;background:var(--ck-plate);}
.ck-cur .ck-n{color:var(--fg);}
.ck-tk{font:400 10px/1 var(--f-mono);color:var(--fg-3);letter-spacing:.02em;white-space:nowrap;font-variant-numeric:tabular-nums;}
.ck-ch{font:500 9.5px/1 var(--f-mono);letter-spacing:.13em;text-transform:uppercase;color:var(--fg-3);white-space:nowrap;padding:3px 5px;border-radius:5px;background:var(--ck-plate);}
.ck-ch b{color:var(--ck-ink);font-weight:500;margin-right:7px;}
.ck-lab{font:500 9.5px/1 var(--f-mono);letter-spacing:.13em;text-transform:uppercase;color:var(--fg-3);white-space:nowrap;padding:3px 5px;border-radius:5px;background:var(--ck-plate);}
.ck-lab.g{color:var(--ck-ink);}

.ck-tag{display:flex;align-items:center;gap:7px;padding:6px 10px 6px 8px;border-radius:9px;background:var(--surface);
  border:1px solid var(--line-2);font:500 10.5px/1 var(--f-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--fg);white-space:nowrap;}
.ck-tag>b{width:8px;height:8px;border-radius:2px;background:var(--fg);flex:none;}
.ck-tag.g{color:var(--ck-ink);border-color:color-mix(in oklab,var(--accent) 40%,var(--line-2));}
.ck-tag.g>b{background:var(--accent);}
.ck-o .ck-tag svg{width:13px;height:13px;}

.ck-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 8px;border-radius:7px;background:var(--ck-chip);color:var(--ck-ink);
  font:500 9.5px/1 var(--f-mono);letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;}
.ck-chip.ink{background:var(--fg);color:var(--surface);}
.ck-chip.out{background:var(--surface);color:var(--fg);box-shadow:inset 0 0 0 1px var(--line-2);}
.ck-chip.red{background:var(--ck-red-soft);color:var(--ck-red-ink);}
.ck-chip svg{stroke-width:2;}

.ck-card{background:var(--surface);border:1px solid var(--line-2);border-radius:12px;padding:10px 12px 11px;
  box-shadow:0 1px 2px color-mix(in oklab,var(--fg) 4%,transparent),0 14px 34px -22px color-mix(in oklab,var(--fg) 35%,transparent);font:400 12px/1.35 var(--f-body);color:var(--fg);white-space:nowrap;}
:root[data-variant="eclipse"] .ck-card{box-shadow:0 18px 40px -24px color-mix(in oklab,var(--bg) 90%,transparent);}
.ck-k{display:flex;align-items:center;gap:6px;font:500 9.5px/1 var(--f-mono);letter-spacing:.13em;text-transform:uppercase;color:var(--fg-3);}
.ck-k b{color:var(--ck-ink);font-weight:500;}
.ck-k .ck-ok{margin-left:auto;color:var(--ck-ink);display:inline-flex;}
.ck-row{display:flex;align-items:center;gap:6px;font:500 9.5px/1 var(--f-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--fg-3);margin-top:6px;}
.ck-row.g{color:var(--ck-ink);}
.ck-o .ck-row svg,.ck-card .ck-row svg{width:11px;height:11px;stroke-width:2.2;}
.ck-eq{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--surface);border:1px solid var(--line-2);
  font:500 13px/1 var(--f-mono);color:var(--ck-ink);}
.ck-eq.ink{background:var(--fg);border-color:var(--fg);color:var(--surface);}
.ck-eq.g{background:var(--accent);border-color:var(--accent);color:var(--surface);}
.ck-cap{display:inline-flex;align-items:center;gap:6px;padding:5px 7px;border-radius:7px;background:var(--surface);color:var(--fg-3);
  box-shadow:inset 0 0 0 1px var(--line-2);font:500 9.5px/1 var(--f-mono);letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;}
.ck-cap.m{color:var(--ck-ink);background:var(--ck-chip);box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--accent) 45%,transparent);}

.ck-sm .ck-tag{font-size:8.5px;letter-spacing:.1em;padding:4px 7px 4px 6px;gap:5px;border-radius:7px;}
.ck-sm .ck-tag>b{width:6px;height:6px;}
.ck-sm .ck-chip,.ck-sm .ck-cap{font-size:8.5px;letter-spacing:.1em;padding:4px 6px;}
.ck-sm .ck-t{font-size:10.5px;}
.ck-sm .ck-n{font-size:9px;}
`;
/* a stylesheet, once per page */
export function css(id, text) {
  if (document.getElementById(id)) return;
  const st = document.createElement('style'); st.id = id; st.textContent = text; document.head.appendChild(st);
}

/* ---------- marks: ring nodes and square markers, as crisp camera-facing SDF quads ---------- */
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
uniform vec3 uB, uF, uH, uC;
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
  if (uCore > 0.0) { float cm = 1.0 - smoothstep(-aa, aa, sd(vP, vR * uCore)); c = mix(c, uC, cm); a = mix(a, 1.0, cm); }
  a *= uOp * (1.0 - smoothstep(uFog.x, uFog.y, vD));
  if (a < 0.002) discard;
  gl_FragColor = vec4(c, a);
}`;
export const QUAD = new THREE.PlaneGeometry(1, 1);

/* ---------- one kit per scene: its stage, and the things drawn on it ----------
   o.split   long straight lines are cut into pieces this long (0: never)
   o.ro      a line's place in the drawing order when none is given
   o.dist    measure every line, not only the ones that are revealed or dashed */
export function createKit(o = {}) {
  const split = o.split ?? 0.4, RO = o.ro ?? 1;
  const tmp = new V3(), ndc = new V3();
  const K = {
    W: 1, H: 1, SM: false, C: null, PAL: {}, R: null, LR: null, scene: null, cam: null, root: null,
    hooks: [], lineMats: [],
    fogU: { value: new THREE.Vector2(8, 30) }, viewHU: { value: 400 },
  };

  /* the stage: a transparent canvas over the page's own surface, and over it a layer for labels.
     s.cls: the scene's own class on the root; s.labels false: no label layer of the kit's (the scene places its own);
     s.clip: lines may be cut by planes; s.fov, s.far: the camera */
  K.mount = (ctx, s = {}) => {
    K.C = ctx.colors; K.W = Math.max(1, ctx.w); K.H = Math.max(1, ctx.h); K.SM = K.W < 560;
    css('ck-style', CSS);
    const root = K.root = document.createElement('div');
    root.className = 'ck-root' + (s.cls ? ' ' + s.cls : '') + (K.SM ? ' ck-sm' : '');
    ctx.host.appendChild(root);
    const R = K.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    R.outputColorSpace = THREE.LinearSRGBColorSpace;
    R.setPixelRatio(Math.min(2, ctx.dpr || 1));
    R.setClearColor(0x000000, 0);
    if (s.clip) R.localClippingEnabled = true;
    R.setSize(K.W, K.H, false);
    root.appendChild(R.domElement);
    if (s.labels !== false) {
      K.LR = new CSS2DRenderer();
      K.LR.domElement.className = 'ck-lay';
      K.LR.setSize(K.W, K.H);
      root.appendChild(K.LR.domElement);
    }
    K.scene = new THREE.Scene();
    K.scene.fog = new THREE.Fog(0xffffff, K.fogU.value.x, K.fogU.value.y);
    K.cam = new THREE.PerspectiveCamera(s.fov ?? 30, K.W / K.H, 0.1, s.far ?? 400);
    return K;
  };
  /* the stage has a new size. The camera's own framing stays with the scene */
  K.resize = (w, h) => {
    K.W = Math.max(1, w); K.H = Math.max(1, h); K.SM = K.W < 560;
    K.root.classList.toggle('ck-sm', K.SM);
    K.R.setSize(K.W, K.H, false);
    if (K.LR) K.LR.setSize(K.W, K.H);
    K.viewHU.value = K.H;
    K.lineMats.forEach((m) => m.resolution.set(K.W, K.H));
  };
  /* the site's colours have changed (light and dark). more: the scene's own colours, see palette() */
  K.theme = (colors, more, before) => {
    K.C = colors; K.PAL = palette(colors, more);
    if (before) before(K.PAL);      /* the scene takes the new colours before anything is repainted with them */
    K.hooks.forEach((f) => f());
    if (K.scene) K.scene.fog.color.copy(K.PAL.surface);
    return K.PAL;
  };

  /* ----- the distance fade: between near and far from the camera everything goes into the surface colour ----- */
  K.fog = (near, far) => { K.fogU.value.set(near, far); K.scene.fog.near = near; K.scene.fog.far = far; };
  /* the same fade for a label (HTML is not fogged by the renderer) */
  K.dfade = (obj, k = 1) => {
    obj.getWorldPosition(tmp);
    return 1 - ramp(tmp.distanceTo(K.cam.position), K.fogU.value.x * 1.05 * k, K.fogU.value.y * 0.72 * k);
  };
  K.dfadeAt = (p, k = 1) => 1 - ramp(p.distanceTo(K.cam.position), K.fogU.value.x * 1.05 * k, K.fogU.value.y * 0.72 * k);
  /* labels fade before they reach the bottom or side edge of the stage */
  K.edgeK = (obj, both) => {
    obj.getWorldPosition(ndc); ndc.project(K.cam);
    if (ndc.z > 1) return 0;
    const k = Math.min(ramp(ndc.y, -0.97, -0.8), ramp(1 - Math.abs(ndc.x), 0.02, 0.14));
    return both ? Math.min(k, ramp(ndc.y, 0.86, 0.72)) : k;
  };
  /* how deep into the picture a straight line is when it leaves the stage: from point p along the unit direction d, up to
     len away. Infinity when it never leaves (it runs to the horizon inside the picture). For fitting the fade to a view */
  K.exitDepth = (p, d, len = 200) => {
    const cam = K.cam, inside = (s) => {
      tmp.copy(p).addScaledVector(d, s).applyMatrix4(cam.matrixWorldInverse);
      if (tmp.z > -cam.near) return false;
      const z = -tmp.z; tmp.applyMatrix4(cam.projectionMatrix);
      return Math.abs(tmp.x) <= 1 && Math.abs(tmp.y) <= 1 ? z : false;
    };
    if (inside(0) === false) return Infinity;
    if (inside(len) !== false) return Infinity;
    let lo = 0, hi = len;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (inside(m) !== false) lo = m; else hi = m; }
    return inside(lo);
  };

  /* ----- lines (screen-space widths, fogged into the surface) ----- */
  function lineMat(role, w, q, dashed) {
    const m = new LineMaterial({ linewidth: w, transparent: true, depthTest: false, depthWrite: false, fog: q.fog !== false, dashed });
    if (q.reveal) { m.dashSize = 1e6; m.gapSize = 1e7; }
    if (q.dash) { m.dashSize = q.dash[0]; m.gapSize = q.dash[1]; }
    m.opacity = q.op ?? 1;
    m.resolution.set(K.W, K.H);
    K.lineMats.push(m);
    if (role) K.hooks.push(() => m.color.copy(K.PAL[role]));
    return m;
  }
  /* pts: points ([x, y, z] or Vector3), or one flat array. q.reveal: drawn on by setting material.dashSize to a length;
     q.dash: [dash, gap]; q.ro: place in the drawing order; q.parent; q.op: opacity; q.fog false: not faded; q.split: see above */
  K.mkLine = (pts, role, w, q = {}) => {
    const g = new LineGeometry();
    let flat = typeof pts[0] === 'number' ? pts : pts.flatMap((p) => (p.isVector3 ? [p.x, p.y, p.z] : p));
    const sp = q.split ?? split;
    if (sp && flat.length === 6) {
      /* long straight lines get short segments: a segment that crosses the camera plane is trimmed on the GPU
         and its dash distance would drift, so a reveal (the trail, a lane) would overshoot the present */
      const [ax, ay, az, bx, by, bz] = flat, len = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(1, Math.ceil(len / sp));
      if (n > 1) { flat = []; for (let i = 0; i <= n; i++) { const k = i / n; flat.push(ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k); } }
    }
    g.setPositions(flat);
    const l = new Line2(g, lineMat(role, w, q, !!(q.reveal || q.dash)));
    if (o.dist || q.reveal || q.dash) l.computeLineDistances();
    l.frustumCulled = false; l.renderOrder = q.ro ?? RO;
    (q.parent || K.scene).add(l);
    return l;
  };
  /* arr: pairs of points, flat */
  K.mkSegs = (arr, role, w, q = {}) => {
    const g = new LineSegmentsGeometry(); g.setPositions(arr);
    const l = new LineSegments2(g, lineMat(role, w, q, false));
    l.frustumCulled = false; l.renderOrder = q.ro ?? RO;
    (q.parent || K.scene).add(l);
    return l;
  };
  K.lineLen = (l) => { const d = l.geometry.attributes.instanceDistanceEnd; return d ? d.array[d.array.length - 1] : 0; };
  K.show = (obj, a) => { obj.visible = a > 0.004; if (obj.material) obj.material.opacity = a; };
  K.reveal = (l, len) => { l.material.dashSize = Math.max(1e-4, len); };

  /* ----- marks -----
     q.shape 0 ring, 1 rounded square; px its size; border; core: a filled centre (0..1 of the size); halo: a soft ring around;
     b, f, h, c: the palette roles of border, fill, halo and core */
  K.mkMark = (q) => {
    const halo = q.halo || 0;
    const u = {
      uPx: { value: q.px }, uViewH: K.viewHU, uRef: { value: q.ref ?? 9 }, uMinS: { value: q.minS ?? 0.45 }, uMaxS: { value: q.maxS ?? 1.18 },
      uPad: { value: halo * (q.soft ? 2.6 : 1) + 2 },
      uB: { value: new THREE.Color() }, uF: { value: new THREE.Color() }, uH: { value: new THREE.Color() }, uC: { value: new THREE.Color() },
      uBW: { value: q.border ?? 2.5 }, uHalo: { value: halo }, uHA: { value: 0.12 }, uFA: { value: q.fA ?? 1 },
      uOp: { value: 1 }, uShape: { value: q.shape || 0 }, uRad: { value: q.radius ?? 3 }, uCore: { value: q.core ?? 0 }, uSoft: { value: 0 },
      uFog: K.fogU,
    };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: MVS, fragmentShader: MFS, transparent: true, depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(QUAD, mat); mesh.frustumCulled = false; mesh.renderOrder = q.ro ?? 10;
    const mk = { mesh, u, px: q.px, roles: { b: q.b || 'accent', f: q.f || 'surface', h: q.h || 'accent', c: q.c || q.b || 'accent' } };
    mesh.userData.mk = mk;
    K.hooks.push(() => {
      const P = K.PAL;
      u.uB.value.copy(P[mk.roles.b]); u.uF.value.copy(P[mk.roles.f]); u.uH.value.copy(P[mk.roles.h]); u.uC.value.copy(P[mk.roles.c]);
      const ha = q.haloA || [0.12, 0.17]; u.uHA.value = K.C.dark ? ha[1] : ha[0];
      u.uSoft.value = (q.soft === true || (q.soft === 'dark' && K.C.dark)) ? 1 : 0;
    });
    if (q.pos) mesh.position.copy(q.pos);
    (q.parent || K.scene).add(mesh);
    return mk;
  };
  K.markA = (mk, a, pxK = 1) => { mk.mesh.visible = a > 0.004; mk.u.uOp.value = a; mk.u.uPx.value = mk.px * pxK; };

  return K;
}
