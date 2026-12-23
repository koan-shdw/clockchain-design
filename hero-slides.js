/* Homepage top: two messages of equal weight share one space and take turns (12-22 feedback, note 1).
   The problem statement, then "Be remembered", twelve seconds each, round and round.

   Under them: one short line per message (it fills as its time runs, and a press shows that message) and a round button
   that holds the turn-taking. It also holds while the pointer is on the messages, while the keyboard is in them, while the
   page is hidden and while the top of the page is out of sight. A sideways swipe switches too.
   Visitors who have turned motion off get no turn-taking: the first message stays until they press the other line.
   Without this script both messages show, one after the other. */
(function () {
  var root = document.querySelector('[data-hero-slides]'); if (!root) return;
  var track = root.querySelector('.hs-track');
  var slides = [].slice.call(root.querySelectorAll('.hs-slide')); if (!track || slides.length < 2) return;
  var HOLD = 12;      /* seconds each */
  var manual = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, userPaused = false, hover = false, keys = false, seen = true;
  var PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';

  root.setAttribute('role', 'region'); root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', 'What Clockchain is for');
  var nav = document.createElement('div'); nav.className = 'hs-nav';
  var segs = slides.map(function (s, i) {
    s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hs-seg'; b.innerHTML = '<span><i></i></span>';
    b.setAttribute('aria-label', 'Show message ' + (i + 1) + ' of ' + slides.length + ': ' + (s.getAttribute('data-name') || ''));
    b.addEventListener('click', function () { show(i); });
    b.querySelector('i').addEventListener('animationend', function () { if (i === cur) show(cur + 1); });
    nav.appendChild(b); return b;
  });
  var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'hs-pause';
  pb.addEventListener('click', function () { userPaused = !userPaused; sync(); });
  nav.appendChild(pb); root.appendChild(nav);
  root.style.setProperty('--hs-dur', HOLD + 's');
  root.classList.add('is-js'); if (manual) root.classList.add('is-manual');

  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      var on = k === cur; s.classList.toggle('is-on', on); s.inert = !on; s.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    segs.forEach(function (b, k) {
      var f = b.querySelector('i');
      b.classList.remove('is-on'); void f.offsetWidth;      /* its line starts again from empty */
      b.classList.toggle('is-on', k === cur); b.classList.toggle('is-done', k < cur);
      if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function sync() {
    root.classList.toggle('is-held', userPaused || hover || keys || !seen || document.hidden);
    root.classList.toggle('is-paused', userPaused);
    if (pb._p !== userPaused) {      /* only when it changes: redrawing it under a press would lose the press */
      pb._p = userPaused; pb.innerHTML = userPaused ? PLAY : PAUSE;
      pb.setAttribute('aria-label', userPaused ? 'Let the two messages take turns again' : 'Stay on this message');
    }
    track.setAttribute('aria-live', userPaused || manual ? 'polite' : 'off');
  }

  root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; sync(); } });
  root.addEventListener('pointerleave', function () { hover = false; sync(); });
  root.addEventListener('focusin', function () { keys = !!root.querySelector(':focus-visible'); sync(); });
  root.addEventListener('focusout', function () { keys = false; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[en.length - 1].isIntersecting; sync(); }, { threshold: 0.2 }).observe(root);
  /* a sideways swipe on a touch screen */
  var sw = null;
  track.addEventListener('pointerdown', function (e) { sw = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY }; });
  track.addEventListener('pointerup', function (e) {
    if (!sw) return; var dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
  });
  track.addEventListener('pointercancel', function () { sw = null; });

  show(0); sync();
  window.__hs = { show: show, at: function () { return cur; } };
})();
