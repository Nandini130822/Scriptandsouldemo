const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const img = n => `assets/img/${n}.webp`, inr = n => '₹' + n.toLocaleString('en-IN');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const products = {
  'first-blush': { name: 'First Blush', size: '50 ml extrait de parfum', price: 1499, was: 2600, thumb: 't-fb',
    text: 'Every story begins with a single morning. The quiet excitement of a new beginning, and the invisible confidence of a clean slate.',
    phases: [['Opening', 'fb1', ['Bergamot', 'Mint', 'Aquatic notes']], ['Heart', 'fb2', ['Lavender', 'Geranium', 'Rosemary', 'Green florals']], ['Drydown', 'fb3', ['Cedarwood', 'Amber', 'Oakmoss', 'Musk']]] },
  'library-date': { name: 'Library Date', size: '50 ml extrait de parfum', price: 1499, was: 2600, thumb: 't-ld',
    text: 'The chapter where strangers become familiar, and time slows down between old book spines, warm coffee cups, and lingering smiles.',
    phases: [['Opening', 'ld1', ['Bergamot', 'Lavender']], ['Heart', 'ld2', ['Roasted coffee', 'Creamy hazelnut', 'Dark chocolate']], ['Drydown', 'ld3', ['Vanilla', 'Leather', 'Cedarwood', 'Tonka bean']]] },
  'the-unwritten': { name: 'The Unwritten', size: '50 ml extrait de parfum', price: 1499, was: 2600, thumb: 't-uw',
    text: 'The story that belongs entirely to the future, where the road ahead is unfamiliar and beautifully unknown.',
    phases: [['Opening', 'uw1', ['Lemon', 'Ginger', 'Mint']], ['Heart', 'uw2', ['Sage', 'Geranium', 'Violet leaf']], ['Drydown', 'uw3', ['Cedarwood', 'Amberwood', 'Soft musk', 'Tonka bean']]] },
  'story-bundle': { name: 'Story Bundle', size: '3 × 10 ml', price: 1099, was: 2000, thumb: 't-sb' }
};

/* Collection */
const scents = Object.entries(products).filter(([, p]) => p.phases);
const nameClass = id => id === 'the-unwritten' ? 'name caps' : 'name';
$('.shelf').innerHTML = scents.map(([id, p]) => `<article class="card" id="${id}">
  <a class="shot" href="#notes" data-note="${id}" aria-label="Read the notes of ${p.name}"><img src="${img(p.thumb.replace('t-', 's-'))}" alt="${p.name}, 50 ml bottle" loading="lazy"><img src="${img(p.thumb.replace('t-', 'b-'))}" alt="" loading="lazy"></a>
  <h3 class="${nameClass(id)}">${p.name}</h3>
  <p>${p.phases.map(x => x[2][0]).join(', ')}</p>
  <div class="card-row"><p>${inr(p.price)} <s>${inr(p.was)}</s></p><button data-add="${id}" aria-label="Add ${p.name} to bag">Add to bag</button></div>
</article>`).join('');

/* Notes */
const mood = { 'first-blush': 'dreamer', 'library-date': 'thinker', 'the-unwritten': 'explorer' };
$('.notes-img').innerHTML = scents.map(([id, p]) => `<img src="${img(mood[id])}" data-id="${id}" alt="${p.name}" loading="lazy">`).join('');
$('.tabs').innerHTML = scents.map(([id, p]) => `<button role="tab" aria-controls="sheet" data-note="${id}">${p.name}</button>`).join('');
function showNotes(id) {
  const p = products[id], old = $('.sheet');
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.note === id));
  $$('.notes-img img').forEach(i => { i.classList.toggle('on', i.dataset.id === id); i.ariaHidden = i.dataset.id !== id; });
  old.innerHTML = `<p class="lead">${p.text}</p><dl>${p.phases.map(([ph, , n]) => `<div><dt>${ph}</dt><dd>${n.join(', ')}</dd></div>`).join('')}</dl>`;
  old.style.animation = 'none'; old.offsetWidth; old.style.animation = '';
}
showNotes('library-date');
document.addEventListener('click', e => { const t = e.target.closest('[data-note]'); if (t) showNotes(t.dataset.note); });

/* Nav and reveals */
const nav = $('.nav'); let last = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; nav.classList.toggle('solid', y > innerHeight * .7);
  if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 200); last = y; }
}, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.intro, .collection h2, .card, .bundle-copy, .story > *, .craft, .quotes > *').forEach(el => { el.classList.add('rv'); io.observe(el); });

/* Films */
$('.reel').innerHTML = ['First Blush', 'First Blush', 'The Unwritten', 'Story Bundle'].map((n, i) =>
  `<button class="film" aria-label="Film ${i + 1}, toggle sound"><video src="assets/video/film-${i + 1}.mp4" poster="assets/video/film-${i + 1}.jpg" muted loop playsinline preload="none"></video><span>Tap for sound</span></button>`).join('');
const vids = $$('.film video');
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !calm ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .3 });
vids.forEach(v => { seen.observe(v); v.parentNode.onclick = () => {
  const on = v.muted; vids.forEach(o => { o.muted = true; o.nextElementSibling.textContent = 'Tap for sound'; });
  v.muted = !on; if (on) v.nextElementSibling.textContent = 'Mute'; v.play();
}; });

/* Menu */
const links = [['First Blush', '#first-blush', 'dreamer'], ['Library Date', '#library-date', 'thinker'], ['The Unwritten', '#the-unwritten', 'explorer'], ['Story Bundle', '#bundle', 'glass']];
$('.menu nav').innerHTML = links.map(l => `<a href="${l[1]}">${l[0]}</a>`).join('') + '<a class="minor" href="#notes">Read the notes</a><a class="minor" href="#craft">The craft</a><a class="minor" href="#story">Our story</a><a class="minor" href="https://thescriptandsoul.com/pages/faq" target="_blank" rel="noopener">Questions</a>';
$('.menu-img').innerHTML = links.map((l, i) => `<img src="${img(l[2])}" alt="" loading="lazy" class="${i ? '' : 'on'}">`).join('');
$$('.menu nav a').forEach((a, i) => {
  a.onpointerenter = () => i < 4 && $$('.menu-img img').forEach((m, j) => m.classList.toggle('on', i === j));
  a.addEventListener('click', () => $('#menu').close());
});

/* Bag */
const bag = {};
function drawBag() {
  const ids = Object.keys(bag), n = ids.reduce((t, i) => t + bag[i], 0), total = ids.reduce((t, i) => t + bag[i] * products[i].price, 0);
  $('.bag-count').textContent = n;
  $('.bag-items').innerHTML = ids.length ? ids.map(i => { const p = products[i]; return `<div class="item"><img src="${img(p.thumb)}" alt=""><div><h3>${p.name}</h3><p>${p.size}</p><div class="qty"><button data-q="-1" data-id="${i}" aria-label="Remove one ${p.name}">−</button><span>${bag[i]}</span><button data-q="1" data-id="${i}" aria-label="Add one ${p.name}">+</button></div></div><p>${inr(p.price * bag[i])}</p></div>`; }).join('')
    : '<p class="empty">Nothing here yet. The Story Bundle is a good first page.</p><button class="btn btn-dark" data-add="story-bundle">Add the Story Bundle</button>';
  $('.bag-foot').hidden = !ids.length;
  $('.bag-foot').innerHTML = `<div class="row total"><span>Subtotal</span><span>${inr(total)}</span></div><p>Extra savings on UPI and prepaid orders.</p><button class="btn btn-dark" data-checkout>Checkout</button>`;
}
drawBag();
document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-q],[data-open],[data-close],[data-checkout]');
  if (e.target.matches('dialog')) return e.target.close();
  if (!t) return; const d = t.dataset;
  if (d.add) { bag[d.add] = (bag[d.add] || 0) + 1; drawBag(); if (!$('#bag').open) $('#bag').showModal(); }
  if (d.q) { bag[d.id] += +d.q; if (bag[d.id] < 1) delete bag[d.id]; drawBag(); }
  if (d.open) $('#' + d.open).showModal();
  if ('close' in d) t.closest('dialog').close();
  if ('checkout' in d) t.textContent = 'Demo: connects to your Shopify checkout';
});
