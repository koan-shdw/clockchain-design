/* AI & Agents section player.
   Builds the chapter marks, the progress ruler, the caption and the still list from window.CC_STORY,
   runs the clock (starts when the section is in view, loops, pauses off screen), and drives one 3D scene.

   Scene module contract (its default export):
     init(ctx)        ctx = { host, story, colors, w, h, dpr }   may return a Promise
     frame(s)         s = { t, dt, total, step, stepId, stepT, line, lineT, ch, playing }
                      Draw as a function of (step, stepT) so jumps and pauses always look right;
                      t may drive ambient motion only.
     resize(w, h)
     theme(colors)    colors = { accent, fg, fg2, fg3, line, line2, bg, bgAlt, surface, surface2 } as '#rrggbb'
   The scene module (and Three.js with it) loads only when the section comes near the viewport.
   Visitors who have turned motion off get the steps as a still list instead.

   Plain mode (opts.plain, the homepage): no chapter marks, no ruler, no step titles. The caption is story.captions,
   whole sentences whose parts light up at their own second. With motion off, or if the scene cannot load, the sentences
   show as text; with motion off the scene also draws one still picture, at story.stillAt.

   The place in the animation is a handle that can be dragged (12-23 feedback), and there is a button to start again.
   With a ruler: the handle is on the ruler, the button beside pause. Plain mode: a bar over the foot of the picture,
   shown while the pointer is on the picture, while it is held, and for a few seconds after a touch. */

const STILL = matchMedia('(prefers-reduced-motion: reduce)');
const Q = new URLSearchParams(location.search);

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function clock(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return String(m).padStart(2, '0') + ':' + s.toFixed(3).padStart(6, '0');
}
const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

/* CSS colour (any syntax, oklch included) -> '#rrggbb', through a 1px canvas */
const cv = document.createElement('canvas'); cv.width = cv.height = 1;
const cx = cv.getContext('2d', { willReadFrequently: true });
function hex(css) {
  cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1);
  const d = cx.getImageData(0, 0, 1, 1).data;
  return '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
}
function readColors(scope) {
  const probe = el('span'); probe.style.display = 'none'; scope.appendChild(probe);
  const out = {};
  const map = { accent: '--accent', fg: '--fg', fg2: '--fg-2', fg3: '--fg-3', line: '--line', line2: '--line-2',
    bg: '--bg', bgAlt: '--bg-alt', surface: '--surface', surface2: '--surface-2' };
  for (const k in map) { probe.style.color = 'var(' + map[k] + ')'; out[k] = hex(getComputedStyle(probe).color); }
  /* lines are translucent in dark mode: give scenes the colour they actually show on the stage */
  for (const k of ['line', 'line2']) {
    probe.style.color = 'color-mix(in srgb, var(' + map[k] + '), var(--surface))';
    out[k] = hex(getComputedStyle(probe).color);
  }
  probe.remove();
  out.dark = document.documentElement.getAttribute('data-variant') === 'eclipse';
  return out;
}

export function mount(root, opts) {
  /* opts.story: another storyboard (the Shadow page); default the Agents one */
  const story = opts.story || window.CC_STORY;
  const plain = !!opts.plain;
  /* a chapter's status dot: chapter.live when the story says, else the first is live and the second in development */
  const liveCls = (c, i) => ((c.live != null ? c.live : i === 0) ? 'is-live' : 'is-dev');
  const steps = story.steps, chapters = story.chapters;
  const starts = []; let total = 0;
  steps.forEach((s) => { starts.push(total); total += s.dur; });
  const chStart = chapters.map((c, i) => starts[steps.findIndex((s) => s.ch === i)]);
  const chEnd = chapters.map((c, i) => { const last = steps.map((s) => s.ch).lastIndexOf(i); return starts[last] + steps[last].dur; });

  /* ---------- DOM ---------- */
  root.classList.add('ag-player');
  const stage = el('div', 'ag-stage');
  const host = el('div', 'ag-canvas'); host.setAttribute('aria-hidden', 'true');
  const chips = el('div', 'ag-chips');
  chapters.forEach((c, i) => {
    const b = el('button', 'ag-chip',
      '<span class="ag-chip-n">' + c.n + '</span><span class="ag-chip-l">' + esc(c.label) + '</span>' +
      '<span class="ag-chip-s ' + liveCls(c, i) + '">' + esc(c.status) + '</span>');
    b.type = 'button'; b.dataset.ch = i;
    b.setAttribute('aria-label', 'Play from ' + c.label + ' (' + c.status + ')');
    b.addEventListener('click', () => { seek(chStart[i]); });
    chips.appendChild(b);
  });
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  const pauseBtn = el('button', 'ag-pause'); pauseBtn.type = 'button';
  pauseBtn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
  const againBtn = el('button', 'ag-again', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4.6h4.6"/></svg>');
  againBtn.type = 'button'; againBtn.setAttribute('aria-label', plain ? 'Start again' : 'Start this animation again');
  againBtn.addEventListener('click', () => again());
  /* the place in the animation: a handle, read out as a slider */
  const thumb = el('div', 'ag-thumb'); thumb.tabIndex = 0;
  thumb.setAttribute('role', 'slider'); thumb.setAttribute('aria-label', 'Place in the animation');
  thumb.setAttribute('aria-valuemin', '0'); thumb.setAttribute('aria-valuemax', String(Math.round(total)));
  stage.append(host, chips, pauseBtn);
  if (!plain) stage.append(againBtn);

  /* round 2: the two animations as two clear buttons, each with its sentence and its own progress.
     opts.ui: 'chips' (round 1, in the stage) | 'tabs' (above the stage) | 'timeline' (under the ruler, sized to each part) | 'cards' (under the caption) */
  const ui = opts.ui || 'chips';
  root.dataset.ui = ui;
  const navBtns = [];
  let nav = null;
  if (ui !== 'chips') {
    nav = el('div', 'ag-nav ag-nav-' + ui);
    nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Two animations');
    const len = (i) => { const s = Math.round(chEnd[i] - chStart[i]); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    chapters.forEach((c, i) => {
      const b = el('button', 'ag-nb',
        '<span class="ag-nb-top"><span class="ag-nb-n">' + c.n + '</span><span class="ag-nb-l">' + esc(c.label) + '</span>' +
        '<span class="ag-nb-s ' + liveCls(c, i) + '">' + esc(c.status) + '</span><span class="ag-nb-d">' + len(i) + '</span></span>' +
        (c.blurb ? '<span class="ag-nb-b">' + esc(c.blurb) + '</span>' : '') +
        '<span class="ag-nb-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg><em>Play</em></span>' +
        '<span class="ag-nb-bar"><i></i></span>');
      b.type = 'button'; b.dataset.ch = i;
      b.setAttribute('aria-label', 'Play ' + c.label + ' (' + c.status + ')');
      b.addEventListener('click', () => { seek(chStart[i] + 0.001); if (userPaused) { userPaused = false; sync(); } });
      nav.appendChild(b);
      navBtns.push({ b, fill: b.querySelector('.ag-nb-bar i'), i });
    });
    if (ui === 'timeline') {
      /* each button spans its own part of the ruler above it; the end card keeps its short tail */
      nav.style.gridTemplateColumns = chapters.map((c, i) => (chEnd[i] - chStart[i]) + 'fr').join(' ') + ' ' + Math.max(0.001, total - chEnd[chapters.length - 1]) + 'fr';
    }
  }

  const foot = el('div', 'ag-foot');
  const scale = el('div', 'ag-scale', '<span class="ag-now"></span><span class="ag-total">' + clock(total) + '</span>');
  const ruler = el('div', 'ag-ruler');
  const fill = el('div', 'ag-fill');
  ruler.appendChild(fill);
  chapters.forEach((c, i) => {
    const seg = el('div', 'ag-seg');
    seg.style.left = (chStart[i] / total * 100) + '%';
    seg.style.width = ((chEnd[i] - chStart[i]) / total * 100) + '%';
    ruler.appendChild(seg);
  });
  const dots = steps.map((s, i) => {
    if (s.ch < 0) return null;
    const d = el('button', 'ag-dot'); d.type = 'button';
    d.style.left = (starts[i] / total * 100) + '%';
    d.setAttribute('aria-label', 'Play from ' + (s.title || 'the end'));
    d.addEventListener('click', () => seek(starts[i] + 0.001));
    d.dataset.i = i;
    ruler.appendChild(d);
    return d;
  });
  if (!plain) { ruler.appendChild(thumb); scrub(ruler); }
  const cap = el('div', 'ag-cap'); cap.setAttribute('aria-hidden', 'true');
  const capK = el('span', 'ag-cap-k'); const capT = el('p', 'ag-cap-t');
  cap.append(capK, capT);
  foot.append(scale, ruler);
  if (ui === 'timeline') foot.append(nav);
  foot.append(cap);
  if (ui === 'cards') foot.append(nav);

  /* plain mode: the sentences share one space, so the page never moves when they change */
  const says = [];
  let barTime = null, upTimer = 0;
  if (plain) {
    const bar = el('div', 'ag-bar'), track = el('div', 'ag-track', '<i></i>');
    barTime = el('span', 'ag-time');
    track.append(thumb); bar.append(againBtn, track, barTime);
    stage.append(bar, el('div', 'ag-line', '<i></i>'));
    scrub(track);
    stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') up(); });   /* a touch screen has no hover */
    root.classList.add('is-plain');
    foot.textContent = '';
    foot.setAttribute('aria-hidden', 'true');
    story.captions.forEach((c) => {
      const p = el('p', 'ag-say' + (c.big ? ' is-big' : ''));
      const parts = c.parts.map((x) => { const e = el(x.em ? 'em' : 'span', null, esc(x.text)); p.append(e, ' '); return { e, at: x.at }; });
      foot.append(p);
      says.push({ p, parts, from: c.parts[0].at });
    });
  }

  /* the full story as text: read by screen readers always, shown to everyone when motion is off */
  const still = el('div', 'ag-still');
  chapters.forEach((c, i) => {
    const g = el('div', 'ag-still-ch');
    g.appendChild(el('h3', 'ag-still-h', '<span>' + c.n + '</span> ' + esc(c.label) + ' <em>' + esc(c.status) + '</em>'));
    const ol = el('ol');
    steps.filter((s) => s.ch === i).forEach((s) => {
      ol.appendChild(el('li', null, '<b>' + esc(s.title) + '.</b> ' + s.lines.map(esc).join(' ')));
    });
    g.appendChild(ol); still.appendChild(g);
  });
  if (plain) story.captions.forEach((c) => still.appendChild(el('p', c.big ? 'is-big' : null, esc(c.parts.map((x) => x.text).join(' ')))));
  else still.appendChild(el('p', 'ag-still-end', esc(steps[steps.length - 1].lines[0])));
  if (ui === 'tabs') root.append(nav);
  root.append(stage, foot, still);
  const nowEl = scale.querySelector('.ag-now');

  /* ---------- clock ---------- */
  let t = Q.has('t') ? Math.min(total - 0.001, Math.max(0, +Q.get('t') || 0)) : 0;
  let userPaused = Q.has('t');            /* ?t= freezes on that moment (for review captures) */
  let inView = false, onStage = false, speed = 1, scene = null, loading = null, raf = 0, last = 0;
  let scrubbing = false, grab = null, shownSec = -1, shownP = '';
  let colors = readColors(root);
  let shownKey = '';

  function stateAt(tt) {
    let i = 0; while (i < steps.length - 1 && tt >= starts[i + 1]) i++;
    const s = steps[i];
    const stepT = Math.min(1, Math.max(0, (tt - starts[i]) / s.dur));
    const n = s.lines.length;
    const line = Math.min(n - 1, Math.floor(stepT * n));
    return { t: tt, total, step: i, stepId: s.id, stepT, line, lineT: Math.min(1, stepT * n - line), ch: s.ch };
  }

  function paintPlain(tt) {
    let on = 0; says.forEach((s, i) => { if (tt >= s.from) on = i; });
    says.forEach((s, i) => {
      s.p.classList.toggle('on', i === on);
      s.parts.forEach((x) => x.e.classList.toggle('lit', i === on && tt >= x.at));
    });
  }
  function paintBar(tt) {
    const p = (tt / total).toFixed(4);
    if (p !== shownP) { shownP = p; (plain ? stage : ruler).style.setProperty('--ag-p', p); }
    const sec = Math.floor(tt);
    if (sec !== shownSec) {
      shownSec = sec;
      thumb.setAttribute('aria-valuenow', String(sec)); thumb.setAttribute('aria-valuetext', mmss(tt) + ' of ' + mmss(total));
      if (barTime) barTime.textContent = mmss(tt) + ' / ' + mmss(total);
    }
  }
  function paintUI(st) {
    paintBar(st.t);
    if (plain) { paintPlain(st.t); return; }
    const s = steps[st.step];
    const key = st.step + ':' + st.line;
    if (key !== shownKey) {
      shownKey = key;
      const nInCh = s.ch < 0 ? 0 : steps.slice(0, st.step + 1).filter((x) => x.ch === s.ch).length;
      capK.textContent = s.ch < 0 ? 'Clockchain' : String(nInCh).padStart(2, '0') + ' / ' + s.title;
      capT.classList.remove('in'); void capT.offsetWidth;
      capT.textContent = s.lines[st.line]; capT.classList.add('in');
      cap.classList.toggle('is-end', s.ch < 0);
      chips.querySelectorAll('.ag-chip').forEach((b, i) => {
        if (i === s.ch) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      navBtns.forEach(({ b, i }) => { if (i === s.ch) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      dots.forEach((d, i) => { if (d) d.classList.toggle('is-done', i <= st.step); });
    }
    navBtns.forEach(({ fill: f, i }) => {
      const p = Math.min(1, Math.max(0, (st.t - chStart[i]) / (chEnd[i] - chStart[i])));
      f.style.width = (p * 100).toFixed(2) + '%';
    });
    fill.style.width = (st.t / total * 100) + '%';
    nowEl.textContent = clock(st.t);
  }

  function render(dt) {
    const st = stateAt(t);
    st.dt = dt; st.playing = isPlaying();
    paintUI(st);
    if (scene) scene.frame(st);
  }
  function isPlaying() { return inView && !userPaused && !scrubbing && !!scene; }
  function loop(now) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    if (isPlaying()) { t = (t + dt * speed) % total; render(dt); raf = requestAnimationFrame(loop); }
  }
  function sync() {
    const playing = isPlaying();
    pauseBtn.innerHTML = userPaused ? PLAY : PAUSE;
    pauseBtn.setAttribute('aria-label', userPaused ? 'Play animation' : 'Pause animation');
    root.classList.toggle('is-paused', userPaused);
    if (playing && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    if (!playing) render(0);
  }
  function seek(tt) { t = Math.max(0, Math.min(total - 0.001, tt)); render(0); }
  /* from the start: of the whole thing, or with chapters of the one that is playing */
  function again() {
    const c = plain ? -1 : stateAt(t).ch;
    seek(c < 0 ? 0 : chStart[c] + 0.001);
    userPaused = false; sync();
  }
  function up() { root.classList.add('is-up'); clearTimeout(upTimer); upTimer = setTimeout(() => root.classList.remove('is-up'), 3500); }
  /* drag along a track to move through the animation. It holds while it is dragged, and carries on from where it is let go.
     A press on a step mark that does not move is still a jump to that step */
  function scrub(track) {
    const at = (e) => { const r = track.getBoundingClientRect(); seek(Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width))) * total); };
    track.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      grab = { x: e.clientX, dot: e.target.closest ? e.target.closest('.ag-dot') : null, moved: false };
      try { track.setPointerCapture(e.pointerId); } catch (err) { /* the pointer has already gone */ }
      scrubbing = true; root.classList.add('is-scrub');
      if (!grab.dot) at(e);
      sync();
    });
    track.addEventListener('pointermove', (e) => {
      if (!scrubbing) return;
      if (!grab.moved && grab.dot && Math.abs(e.clientX - grab.x) < 4) return;
      grab.moved = true; at(e);
    });
    const end = (e) => {
      if (!scrubbing) return;
      if (e.type === 'pointerup' && grab.dot && !grab.moved) seek(starts[+grab.dot.dataset.i] + 0.001);
      scrubbing = false; root.classList.remove('is-scrub');
      if (plain && e.pointerType && e.pointerType !== 'mouse') up();
      sync();
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => track.addEventListener(n, end));
    thumb.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2, PageDown: -10, PageUp: 10 }[e.key];
      if (d) seek(t + d); else if (e.key === 'Home') seek(0); else if (e.key === 'End') seek(total - 0.05); else return;
      e.preventDefault();
    });
  }

  /* ---------- scene loading ---------- */
  function size() { const r = host.getBoundingClientRect(); return { w: Math.max(1, Math.round(r.width)), h: Math.max(1, Math.round(r.height)) }; }
  function load() {
    if (loading) return loading;
    root.classList.add('is-loading');
    if (plain) setTimeout(() => { if (!scene) root.classList.add('is-failed'); }, 12000);
    loading = import(opts.scene).then(async (mod) => {
      const sc = mod.default; const { w, h } = size();
      await sc.init({ host, story, colors, w, h, dpr: Math.min(2, window.devicePixelRatio || 1) });
      scene = sc;
      if (plain) { const z = size(); sc.resize(z.w, z.h); sc.theme(colors); root.classList.remove('is-failed'); }   /* the page may have changed while it loaded */
      root.classList.remove('is-loading'); root.classList.add('is-ready');
      sync();
    }).catch((err) => { console.error('AI & Agents scene failed to load', err); root.classList.add('is-failed'); });
    return loading;
  }

  const noMotion = STILL.matches || Q.get('still') === '1';
  if (noMotion) {
    root.classList.add('is-still');
    if (!plain) return;
    t = story.stillAt; userPaused = true;
  }
  render(0); sync();
  if (plain) {
    /* no picture (a slow or blocked download, or the graphics context lost): the sentences stand in until it is back */
    const lost = (on) => { root.classList.toggle('is-failed', on); if (!on) setTimeout(() => { const z = size(); if (scene) { scene.resize(z.w, z.h); render(0); } }, 50); };
    host.addEventListener('webglcontextlost', () => lost(true), true);
    host.addEventListener('webglcontextrestored', () => lost(false), true);
    if (noMotion) [1500, 4000].forEach((ms) => setTimeout(() => render(0), ms));   /* the live clock answers a moment after the page */
  }

  new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) load(); }, { rootMargin: '700px 0px' }).observe(root);
  new IntersectionObserver((en) => { onStage = en[en.length - 1].isIntersecting; inView = onStage && !document.hidden; sync(); }, { threshold: 0.3 }).observe(stage);
  new ResizeObserver(() => { if (scene) { const { w, h } = size(); scene.resize(w, h); render(0); } }).observe(host);
  document.addEventListener('visibilitychange', () => { inView = !document.hidden && onStage; sync(); });
  new MutationObserver(() => {
    colors = readColors(root);
    if (scene) { scene.theme(colors); render(0); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-variant'] });

  window.__ag = { seek, again, total, starts, state: () => stateAt(t), pause: () => { userPaused = true; sync(); }, play: () => { userPaused = false; sync(); }, ready: () => loading };
}
