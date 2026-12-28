// Concept A: the small dhow on the horizon under the menu. Without this script the current page is underlined instead.
{
  const bar = document.querySelector('.bar'), boat = bar.querySelector('.boat'), nav = bar.querySelector('nav');
  const home = () => (nav.offsetWidth && nav.querySelector('[aria-current]')) || bar.querySelector('.brand');
  let x = 0, rest;
  const at = (el) => { const r = el.getBoundingClientRect(); return Math.round((el.matches('.brand') ? r.right + 14 : r.left + r.width / 2) - bar.getBoundingClientRect().left); };
  const sail = (to, move = true) => { if (to === x) return; boat.classList.toggle('go', move); boat.classList.toggle('west', move && to < x); boat.classList.toggle('under', move); x = to; bar.style.setProperty('--x', `${to}px`); clearTimeout(rest); rest = setTimeout(() => boat.classList.remove('under'), 700); };
  bar.classList.add('sails');
  // it arrives from the page the guest was on before
  let from = 0; try { from = +sessionStorage.getItem('dt-boat'); } catch {}
  const settle = (move) => { sail(at(home()), move); try { sessionStorage.setItem('dt-boat', x); } catch {} };
  if (from && nav.offsetWidth) { sail(from, false); boat.getBoundingClientRect(); requestAnimationFrame(() => settle(true)); } else settle(false);
  document.fonts?.ready.then(() => settle(true)); addEventListener('resize', () => settle(false));
  nav.addEventListener('mouseover', (e) => { const a = e.target.closest('a'); if (a) sail(at(a)); });
  nav.addEventListener('focusin', (e) => sail(at(e.target)));
  nav.addEventListener('mouseleave', () => settle(true)); nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) settle(true); });
}
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], { book } = window.Dhows;

  // once the shore is open it stays open, also when the window changes size
  setTimeout(() => document.documentElement.classList.add('been'), 2400);

  /* the one dish that stands up on a page does it once, when the guest reaches it */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('shut'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
    $$('.unfold').forEach((f) => { if (f.getBoundingClientRect().top > innerHeight) { f.classList.add('shut'); seen.observe(f); } });
  }

  /* The slip that says "See more" looks for clear space near the lower edge: never on words, buttons or labels. On phones it may move up onto a plain part of a photo. */
  { const cue = $('.cue'), main = $('main');
    const place = () => { if (!cue || !cue.offsetWidth || scrollY > 30) return;
      const small = innerWidth < 900, top = innerHeight - (small ? 470 : 140), busy = [], w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const add = (b, v) => { if (b.width && b.bottom > top && b.top < innerHeight) busy.push([b, v]); };
      while (w.nextNode()) { const t = w.currentNode, e = t.parentElement; if (!t.textContent.trim() || e.closest('.cue,option,.vh') || !e.offsetParent) continue; const g = document.createRange(); g.selectNodeContents(t); [...g.getClientRects()].forEach((b) => add(b, 1)); }
      $$('.btn,input,select,.hour,.day,.said', main).forEach((e) => { if (!e.closest('.cue')) add(e.getBoundingClientRect(), 9); });
      $$('.dhow,.l-food,.crest,.trio .ph,.tag', main).forEach((e) => add(e.getBoundingClientRect(), .9)); // rather not on the boat or the food either
      const wear = (brief, spot, up) => { cue.classList.remove('brief', 'at-left', 'at-mid'); [brief, spot].forEach((k) => k && cue.classList.add(k)); cue.style.setProperty('--up', `${up}px`); };
      let best = [1e9];
      for (const brief of ['', 'brief']) for (const spot of ['', 'at-left', 'at-mid']) { wear(brief, spot, 0); const r = cue.getBoundingClientRect();
        for (let up = 0; up <= (small ? 380 : 0); up += 10) { const n = busy.reduce((t, [b, v]) => t + (b.left < r.right + 2 && b.right > r.left - 2 && b.top < r.bottom - up + 4 && b.bottom > r.top - up - 2 ? v : 0), 0) + (brief ? .5 : 0) + (spot === 'at-mid' ? .1 : 0) + up / 500; if (n < best[0]) best = [n, brief, spot, up]; } }
      wear(...best.slice(1)); };
    place(); document.fonts?.ready.then(() => { place(); dispatchEvent(new Event('resize')); }); addEventListener('resize', place); addEventListener('load', place); setTimeout(place, 1400); }

  /* the photo beside a list follows the line you point at */
  $$('.planning').forEach((p) => {
    const lines = $$('.line', p), pics = $$('.turn .face', p);
    const show = (e) => { const i = lines.indexOf(e.target.closest('.line')); if (i < 0) return; lines.forEach((l, n) => l.classList.toggle('on', n === i)); pics.forEach((f, n) => f.classList.toggle('on', n === i)); };
    p.addEventListener('mouseover', show); p.addEventListener('focusin', show);
  });

  /* the number of people, up and down in fives */
  $$('[data-step]').forEach((b) => { b.hidden = false; b.addEventListener('click', () => { const i = $('input', b.parentElement); i.value = Math.min(5000, Math.max(1, (+i.value || 0) + +b.dataset.step)); i.dispatchEvent(new Event('input', { bubbles: true })); }); });

  /* A food cost the guest has worked out goes with them, whichever occasion or place they tap next on the page. */
  let worked = null;
  $$('.guide').forEach((g) => {
    const f = $('form', g), b = $('.g-book', g), occ = f.elements.o;
    if (occ) occ.addEventListener('input', () => { b.dataset.enquire = occ.value; }, true); // a graduation opens the form as a graduation
    const only = () => { if (g.dataset.type === 'catering' && !/transport/.test(b.dataset.ask)) b.dataset.ask += ' This is the food only. Please add transport and serving to the quote.'; };
    only(); f.addEventListener('input', () => { only(); worked = { ...b.dataset }; });
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-enquire]'); if (!a || !worked || a.closest('.guide') || a.dataset.guests || ['dhow', 'other'].includes(a.dataset.enquire)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const o = { ...a.dataset, type: a.dataset.enquire };
    // the general party button keeps the occasion already chosen in the cost tool
    if (o.type === 'birthday-graduation' && !a.classList.contains('line') && !['corporate', 'catering', 'gala'].includes(worked.enquire)) o.type = worked.enquire;
    book({ ...o, guests: worked.guests, days: worked.days || '', ask: [o.ask, worked.ask].filter(Boolean).join('\n') });
  }, true);

  /* the booking sentence: a dhow ride always asks for the price and the life jackets */
  $$('.plan').forEach((f) => f.addEventListener('submit', (e) => { const v = Object.fromEntries(new FormData(f)); if (v.type !== 'dhow') return; e.preventDefault(); e.stopImmediatePropagation(); book({ ...v, extra: $('[data-enquire=dhow]').dataset.extra }); }, true));

  /* dhow rides: the time you choose changes the light, and goes into the form */
  $$('[name=light]').forEach((r) => {
    const set = () => { if (!r.checked) return; const go = $('.hour-go'); go.dataset.time = r.value; go.textContent = { Morning: 'Book a morning ride', Afternoon: 'Book an afternoon ride', 'Around sunset': 'Ask for a sunset ride' }[r.value]; };
    set(); r.addEventListener('change', () => { set(); $$('[data-enquire=dhow]').forEach((a) => { a.dataset.time = r.value; }); });
  });

  /* which night: the next Friday, Saturday and Sunday, each one opens the form on that day */
  { const none = $('.no-shows'); if (none && !none.hidden) { const pad = (n) => String(n).padStart(2, '0'), now = new Date();
    const days = [5, 6, 0].map((d) => { const x = new Date(now); x.setDate(x.getDate() + ((d - x.getDay() + 7) % 7)); return x; }).sort((a, b) => a - b);
    none.insertAdjacentHTML('afterend', `<div class="days">${days.map((d) => `<a class="day" href="contact.html?type=entertainment" data-enquire="entertainment" data-date="${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}"><small>${d.toDateString() === now.toDateString() ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'long' })}</small>${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</a>`).join('')}</div>`);
    $('.on-acts .btn').textContent = 'Choose another night'; } }

  /* the form: say how the reply comes. On the contact page it starts on a table, so the day and the number of people show at once. */
  $('#enquiry .small').insertAdjacentText('beforeend', ' We reply on the phone number you leave.');
  if ($('.p-contact') && !$('input[name=job]:checked')) { const t = $('input[name=job][value=table]'); t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true })); }
}
