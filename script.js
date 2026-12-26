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
