/* BidBud landing page script.
   1. Store links: paste the real App Store and Google Play links here once the apps are live.
   2. The demo room in the "Four rooms open at launch" window: bids arrive, the clock shrinks, the room sells, then it starts over. */

const STORE_LINKS = {
  ios: '',      // e.g. https://apps.apple.com/app/idXXXXXXXXX
  android: '',  // e.g. https://play.google.com/store/apps/details?id=co.bidbud.app
};

(function storeLinks() {
  const ready = STORE_LINKS.ios || STORE_LINKS.android;
  document.querySelectorAll('[data-store]').forEach((a) => {
    const url = STORE_LINKS[a.dataset.store];
    if (url) { a.href = url; a.rel = 'noopener'; }
  });
  if (STORE_LINKS.ios && STORE_LINKS.android) {
    const soon = document.querySelector('[data-store-soon]');
    if (soon) soon.textContent = 'Free on iPhone and Android, in English and Arabic.';
  }
  return ready;
})();

(function demoRoom() {
  const room = document.querySelector('[data-room]');
  if (!room) return;
  const $ = (s) => room.querySelector(s);
  const bidEl = $('[data-room-bid]'), timeEl = $('[data-room-time]'), callEl = $('[data-room-call]');
  const barEl = $('[data-room-bar]'), feedEl = $('[data-room-feed]'), btnEl = $('[data-room-btn]');
  const soldEl = $('[data-room-sold]'), finalEl = $('[data-room-final]'), chipEl = $('[data-room-chip]');

  const START = 164.70, STEP = 5;
  const BIDDERS = [
    { who: 'lea.b', ini: 'L', bg: '#8fb3ff' },
    { who: 'karim.s', ini: 'K', bg: '#f5b83d' },
  ];
  const WINDOWS = [15, 10];          // seconds to answer, shrinking as the round goes on
  const money = (n) => '$' + n.toFixed(2);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let bid, bids, left, win, timer = null, paused = false;

  function render() {
    bidEl.textContent = money(bid);
    timeEl.textContent = '0:' + String(left).padStart(2, '0');
    barEl.style.transform = 'scaleX(' + (left / win).toFixed(3) + ')';
    btnEl.textContent = 'Bid +$' + STEP + ' · ' + money(bid + STEP);
    const going = bids === BIDDERS.length && left <= 3 && left > 0;
    callEl.textContent = going ? (left <= 1 ? 'Going twice…' : 'Going once…') : 'Next bid within';
    room.toggleAttribute('data-urgent', left <= 5);
  }

  function addBid() {
    const b = BIDDERS[bids];
    bid += STEP; bids += 1;
    win = WINDOWS[Math.min(bids - 1, WINDOWS.length - 1)]; left = win;
    const li = document.createElement('li');
    li.className = 'is-new';
    li.innerHTML = `<span class="pc-av" style="--av:${b.bg}">${b.ini}</span>${b.who}<b>${money(bid)}</b>`;
    feedEl.prepend(li);
    while (feedEl.children.length > 4) feedEl.lastElementChild.remove();
  }

  function reset() {
    bid = START; bids = 0; win = 20; left = 15;
    feedEl.querySelectorAll('.is-new').forEach((n) => n.remove());
    // restore the two rows the bids pushed out
    const base = [['K', '#f5b83d', 'karim.s', 164.70], ['N', '#ffc9a8', 'nour.a', 159.70], ['R', '#4fd1a5', 'rami_k', 154.70], ['M', '#8fb3ff', 'maya.h', 149.70]];
    feedEl.innerHTML = base.map(([i, c, w, a]) => `<li><span class="pc-av" style="--av:${c}">${i}</span>${w}<b>${money(a)}</b></li>`).join('');
    soldEl.hidden = true; chipEl.textContent = 'Live';
    chipEl.className = 'pc-chip pc-chip--live';
    render();
  }

  function tick() {
    if (paused) return;
    left -= 1;
    const bidAt = bids === 0 ? 11 : bids === 1 ? 7 : -1;   // two bids arrive, then nobody answers
    if (left === bidAt) addBid();
    if (left <= 0) {
      left = 0; render();
      finalEl.textContent = money(bid);
      soldEl.hidden = false; chipEl.textContent = 'Sold';
      chipEl.className = 'pc-chip pc-chip--done';
      schedule(reset, 3200, true);
      return;
    }
    render();
    schedule(tick, bids === BIDDERS.length ? 520 : 260);
  }

  function schedule(fn, ms, thenTick) {
    clearTimeout(timer);
    timer = setTimeout(() => { fn(); if (thenTick) schedule(tick, 700); }, ms);
  }

  reset();
  // reduced motion, or a phone: the room stands on its live picture
  if (reduced.matches || window.matchMedia('(max-width: 639px)').matches) return;

  // pause button: anything moving for more than 5 seconds gets one
  const host = room.closest('[data-ui-pause-host]') || room.parentElement;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'loop-pause room-pause';
  btn.setAttribute('aria-label', 'Pause the demo room');
  btn.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  room.parentElement.appendChild(btn);
  btn.addEventListener('click', () => {
    paused = !paused;
    btn.setAttribute('aria-label', paused ? 'Play the demo room' : 'Pause the demo room');
    btn.innerHTML = paused
      ? '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.5 12 8l-7 4.5z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    if (!paused) schedule(tick, 300);
  });

  // runs from page load (never started by scrolling); rests while the tab is hidden
  schedule(tick, 900);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer);
    else if (!paused) schedule(tick, 600);
  });
})();

/* Smooth scrolling for the page's own section links (clicks only, so keyboard focus still lands at once). */
(function smoothAnchors() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    const target = id === 'top' ? document.documentElement : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const y = id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: 'smooth' });
    history.pushState(null, '', '#' + id);
  });
})();
