/* BidBud landing page script.

   SETTINGS — the only lines you may ever need to change:
   1. WEB_APP_URL: where every "Get started" button goes (the browser version of the app).
   2. STORE_LINKS: paste the App Store and Google Play links once the apps are live.
      The store buttons then open the stores, and "Coming soon" disappears. */

const WEB_APP_URL = 'https://app-staging.bidbud.co/';

const STORE_LINKS = {
  ios: '',      // e.g. https://apps.apple.com/app/idXXXXXXXXX
  android: '',  // e.g. https://play.google.com/store/apps/details?id=co.bidbud.app
};

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- links ---- */
document.querySelectorAll('[data-webapp]').forEach((a) => { a.href = WEB_APP_URL; a.rel = 'noopener'; });
document.querySelectorAll('[data-store]').forEach((a) => {
  const url = STORE_LINKS[a.dataset.store];
  if (!url) return;
  a.href = url; a.rel = 'noopener';
  const label = a.querySelector('[data-store-label]');
  if (label) label.textContent = a.dataset.store === 'ios' ? 'Download on the' : 'Get it on';
});
if (STORE_LINKS.ios && STORE_LINKS.android) {
  const soon = document.querySelector('[data-store-soon]');
  if (soon) soon.textContent = 'Free on iPhone, Android and in your browser, in English and Arabic.';
}

/* ---- header: turns white once you scroll past the hero; mobile menu ---- */
(function header() {
  const top = document.querySelector('[data-top]');
  const menu = top.querySelector('.top__menu');
  const drawer = document.getElementById('drawer');
  const hero = document.querySelector('.hero');
  const onScroll = () => {
    const solid = window.scrollY > hero.offsetHeight - 80 || !drawer.hidden;
    top.classList.toggle('is-solid', solid);
    top.classList.toggle('is-glass', !solid && window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  menu.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open; menu.setAttribute('aria-expanded', String(open)); onScroll();
  });
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) { drawer.hidden = true; menu.setAttribute('aria-expanded', 'false'); onScroll(); } });
})();

/* ---- headline: split into words that blur in one by one ---- */
document.querySelectorAll('[data-words]').forEach((el) => {
  // Lines marked data-line keep their own line; words still blur in one by one across them.
  const lines = el.querySelectorAll('[data-line]');
  const parts = lines.length ? [...lines] : [el];
  el.setAttribute('aria-label', parts.map((p) => p.textContent.trim()).join(' '));
  let n = 0;
  parts.forEach((p) => {
    const words = p.textContent.trim().split(/\s+/);
    p.innerHTML = words.map((w, i) => { const k = n++; const d = 100 + [0, 70, 120, 160, 195, 225, 252, 276][Math.min(k, 7)] + Math.max(0, k - 7) * 24; return `<span class="w" aria-hidden="true" style="--i:${k};--wd:${d}ms">${w}${i < words.length - 1 ? ' ' : ''}</span>`; }).join('');
  });
});

/* ---- reveal on scroll ---- */
(function reveal() {
  const els = document.querySelectorAll('.reveal, [data-clock]');
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  els.forEach((e) => io.observe(e));
})();

/* ---- hero phone rises as you scroll ---- */
(function rise() {
  const stage = document.querySelector('[data-rise]');
  if (!stage || reduced) return;
  let ticking = false;
  const update = () => {
    const y = Math.min(window.scrollY, 600);
    stage.style.transform = `translateY(${(-y * 0.22).toFixed(1)}px)`;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
})();

/* ---- numbers count up ---- */
(function countUp() {
  const els = document.querySelectorAll('[data-count]');
  if (reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, end = +el.dataset.count, pre = el.dataset.prefix || '';
    if (end === 0) return;
    const t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(end * e);
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = pre + '0';
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  els.forEach((e) => io.observe(e));
})();

/* ---- how it works: the sticky phone changes screen with each step ---- */
(function story() {
  const steps = [...document.querySelectorAll('[data-step]')];
  const screens = [...document.querySelectorAll('[data-screen]')];
  const dots = [...document.querySelectorAll('.story__dots i')];
  if (!steps.length) return;
  const show = (n) => {
    steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
    screens.forEach((s, i) => s.classList.toggle('is-on', i === n));
    dots.forEach((d, i) => d.classList.toggle('is-on', i === n));
  };
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) show(+en.target.dataset.step);
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach((s) => io.observe(s));
})();

/* ---- perk cards tilt slightly toward the mouse ---- */
(function tilt() {
  if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });
})();

/* ---- hero phone: a live room that plays on a loop ---- */
(function liveRoom() {
  const room = document.querySelector('[data-live]');
  if (!room) return;
  const $ = (s) => room.querySelector(s);
  const bidEl = $('[data-live-bid]'), timeEl = $('[data-live-time]'), ring = $('[data-live-ring]');
  const feed = $('[data-live-feed]'), btn = $('[data-live-btn]'), label = $('[data-live-label]');
  const sold = $('[data-live-sold]'), finalEl = $('[data-live-final]'), winnerEl = $('[data-live-winner]'), chip = $('[data-live-chip]');

  const STEP = 5;
  const BASE = [['K', '#f5b83d', 'karim.s', 164.70], ['N', '#ffc9a8', 'nour.a', 159.70], ['R', '#4fd1a5', 'rami_k', 154.70]];
  const SCRIPT = [ // who bids, and at which second of the clock
    { who: 'lea.b', ini: 'L', bg: '#8fb3ff', at: 9 },
    { who: 'karim.s', ini: 'K', bg: '#f5b83d', at: 6 },
    { who: 'lea.b', ini: 'L', bg: '#8fb3ff', at: 4 },
  ];
  const WINDOWS = [15, 10, 10, 5];
  const money = (n) => '$' + n.toFixed(2);
  const row = (ini, bg, who, amt, isNew) => `<li${isNew ? ' class="is-new"' : ''}><span class="av" style="--av:${bg}">${ini}</span>${who}<b>${money(amt)}</b></li>`;

  let bid, n, left, win, last, timer;

  function render() {
    bidEl.textContent = money(bid);
    timeEl.textContent = left;
    ring.style.setProperty('--p', (left / win).toFixed(3));
    ring.classList.toggle('is-hot', left <= 3);
    btn.textContent = 'Bid +$' + STEP + ' · ' + money(bid + STEP);
    label.textContent = n === SCRIPT.length && left <= 3 && left > 0 ? (left <= 1 ? 'Going twice…' : 'Going once…') : 'Current bid';
  }
  function reset() {
    bid = 164.70; n = 0; win = WINDOWS[0]; left = win; last = 'karim.s';
    feed.innerHTML = BASE.map(([i, c, w, a]) => row(i, c, w, a)).join('');
    sold.hidden = true; chip.textContent = 'Live'; chip.className = 'chip chip--live';
    render();
  }
  function tick() {
    left -= 1;
    const next = SCRIPT[n];
    if (next && left === next.at) {
      bid += STEP; n += 1; last = next.who;
      win = WINDOWS[Math.min(n, WINDOWS.length - 1)]; left = win;
      feed.insertAdjacentHTML('afterbegin', row(next.ini, next.bg, next.who, bid, true));
      while (feed.children.length > 3) feed.lastElementChild.remove();
      bidEl.classList.remove('is-bump'); void bidEl.offsetWidth; bidEl.classList.add('is-bump');
      document.dispatchEvent(new CustomEvent('bb:bid', { detail: { who: next.who, ini: next.ini, bg: next.bg } }));
    }
    if (left <= 0) {
      left = 0; render();
      finalEl.textContent = money(bid); winnerEl.textContent = last;
      sold.hidden = false; chip.textContent = 'Sold'; chip.className = 'chip chip--done';
      timer = setTimeout(() => { reset(); timer = setTimeout(tick, 900); }, 3600);
      return;
    }
    render();
    timer = setTimeout(tick, n === SCRIPT.length ? 700 : 420);
  }

  reset();
  if (reduced) return;
  timer = setTimeout(tick, 1400);
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(tick, 600);
  });
})();

/* ---- smooth scrolling for the page's own links ---- */
(function smoothAnchors() {
  if (reduced) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    const target = id === 'main' ? document.documentElement : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const y = id === 'main' ? 0 : target.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top: y, behavior: 'smooth' });
    history.pushState(null, '', '#' + id);
  });
})();

/* ---- the room: seats under the phone; paddles go up as bids come in; "Have a seat" seats you ---- */
(function room() {
  const box = document.querySelector('[data-seats]');
  if (!box) return;
  const rows = [6, 8, 10], seats = [];
  rows.forEach((n) => {
    const row = document.createElement('div');
    row.className = 'seats__row';
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'seat';
      const p = document.createElement('span');
      p.className = 'pad';
      s.appendChild(p); row.appendChild(s); seats.push(s);
    }
    box.appendChild(row);
  });
  const mine = seats[6 + 4]; // middle of the middle row
  // Each bidder in the phone's live room has a seat; their paddle goes up the moment their bid lands.
  const seatOf = { 'lea.b': 2, 'karim.s': 17, 'nour.a': 8, 'rami_k': 21 };
  document.addEventListener('bb:bid', (e) => {
    const { who, ini, bg } = e.detail;
    const s = seats[seatOf[who] ?? 1];
    if (!s || s === mine) return;
    const p = s.querySelector('.pad');
    p.textContent = ini; p.style.background = bg;
    s.classList.remove('is-up'); void s.offsetWidth; s.classList.add('is-up');
    clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('is-up'), 1400);
  });
  const btn = document.querySelector('[data-take-seat]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    mine.classList.add('is-me', 'is-up');
    mine.querySelector('.pad').textContent = '#047';
    btn.firstChild.textContent = 'Seat #047 is yours ';
    const how = document.getElementById('how');
    setTimeout(() => how && how.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), reduced ? 0 : 700);
  });
})();
