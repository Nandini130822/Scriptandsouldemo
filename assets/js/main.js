const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const base = document.documentElement.dataset.base || '';
const img = n => `${base}assets/img/${n}.webp`, inr = n => '₹' + n.toLocaleString('en-IN');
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

/* Shelf: home, shop and "you may also like" */
const scents = Object.entries(products).filter(([, p]) => p.phases);
$$('.shelf').forEach(shelf => {
  const list = Object.entries(products).filter(([id, p]) => shelf.dataset.except ? id !== shelf.dataset.except : p.phases);
  shelf.innerHTML = list.map(([id, p]) => `<article class="card">
  <a href="${id}.html"><div class="shot"><img src="${img(p.phases ? p.thumb.replace('t-', 's-') : 't-sb')}" alt="${p.name}" loading="lazy"><img src="${img(p.phases ? p.thumb.replace('t-', 'b-') : 'ribbon')}" alt="" loading="lazy"></div>
  <h3 class="name">${p.name}</h3></a>
  <p>${p.phases ? p.phases.map(x => x[2][0]).join(', ') : 'All three, 10 ml each'}</p>
  <div class="card-row"><p>${inr(p.price)} <s>${inr(p.was)}</s></p><button data-add="${id}" aria-label="Add ${p.name} to bag">Add to bag</button></div>
</article>`).join('');
});

/* Notes (home) */
if ($('#notes')) {
  const people = { 'first-blush': ['dreamer', 'For the Dreamer, stepping into something new.'], 'library-date': ['thinker', 'For the Thinker, who finds meaning in the moments between the words.'], 'the-unwritten': ['explorer', 'For the Explorer, who makes their own way.'] };
  $('.notes-img').innerHTML = scents.map(([id, p]) => `<img src="${img(people[id][0])}" data-id="${id}" alt="${p.name}" loading="lazy">`).join('');
  $('.tabs').innerHTML = scents.map(([id, p]) => `<button role="tab" aria-controls="sheet" data-note="${id}">${p.name}</button>`).join('');
  const show = id => {
    const p = products[id], el = $('.sheet');
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.note === id));
    $$('.notes-img img').forEach(i => { i.classList.toggle('on', i.dataset.id === id); i.ariaHidden = i.dataset.id !== id; });
    el.innerHTML = `<p class="who">${people[id][1]}</p><p class="lead">${p.text}</p><dl>${p.phases.map(([ph, , n]) => `<div><dt>${ph}</dt><dd>${n.join(', ')}</dd></div>`).join('')}</dl><a class="link" href="${id}.html">Discover ${p.name}</a>`;
    el.style.animation = 'none'; el.offsetWidth; el.style.animation = '';
  };
  $$('.tabs button').forEach(b => b.onclick = () => show(b.dataset.note));
  show('library-date');
}

/* Nav and reveals */
const nav = $('.nav'); let last = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; nav.classList.toggle('solid', y > ($('.hero') ? innerHeight * .7 : 10));
  if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 200); last = y; }
}, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 15% 0px' });
$$('.rv, .intro, .collection h2, .card, .bundle-copy, .story > *, .craft, .quotes > *').forEach(el => { el.classList.add('rv'); io.observe(el); });

/* Films */
if ($('.reel')) $('.reel').innerHTML = ['First Blush', 'First Blush', 'The Unwritten', 'Story Bundle'].map((n, i) =>
  `<button class="film" aria-label="Film ${i + 1}, toggle sound"><video src="${base}assets/video/film-${i + 1}.mp4" poster="${base}assets/video/film-${i + 1}.jpg" muted loop playsinline preload="none"></video><span>Tap for sound</span></button>`).join('');
const vids = $$('.film video');
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !calm ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .3 });
vids.forEach(v => { seen.observe(v); v.parentNode.onclick = () => {
  const on = v.muted; vids.forEach(o => { o.muted = true; o.nextElementSibling.textContent = 'Tap for sound'; });
  v.muted = !on; if (on) v.nextElementSibling.textContent = 'Mute'; v.play();
}; });

$$('.reelwide video').forEach(v => seen.observe(v));

/* Product page */
$$('.stepper button').forEach(b => b.onclick = () => { const o = $('.stepper output'); o.value = Math.max(1, Math.min(10, +o.value + +b.dataset.step)); });
const bar = $('.stickybuy');
if (bar) new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; bar.classList.toggle('on', on); bar.ariaHidden = !on; $('button', bar).tabIndex = on ? 0 : -1; }).observe($('.add-row'));

/* Contact: opens the visitor's mail app with the message filled in */
const form = $('#contact-form');
if (form) form.onsubmit = e => {
  e.preventDefault(); const f = new FormData(form);
  location.href = `mailto:hello@thescriptandsoul.com?subject=${encodeURIComponent('Message from ' + f.get('name'))}&body=${encodeURIComponent(f.get('message') + '\n\n' + f.get('name') + '\n' + f.get('email'))}`;
  $('[role=status]', form).textContent = 'Your email app will open with the message ready to send.';
};

/* Review carousel */
$$('[data-slide]').forEach(b => b.onclick = () => { const r = $('.rev-row'); r.scrollBy({ left: b.dataset.slide * r.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' }); });

/* Menu */
const links = [['First Blush', 'first-blush.html', 'dreamer'], ['Library Date', 'library-date.html', 'thinker'], ['The Unwritten', 'the-unwritten.html', 'explorer'], ['Story Bundle', 'story-bundle.html', 'glass']];
$('.menu nav').innerHTML = links.map(l => `<a href="${l[1]}">${l[0]}</a>`).join('') + '<div class="minors"><a href="shop.html">Shop all</a><a href="our-story.html">Our story</a><a href="faq.html">Questions</a><a href="contact.html">Contact</a></div>';
$('.menu-img').innerHTML = links.map((l, i) => `<img src="${img(l[2])}" alt="" loading="lazy" class="${i ? '' : 'on'}">`).join('');
$$('.menu nav a').forEach((a, i) => {
  a.onpointerenter = () => i < 4 && $$('.menu-img img').forEach((m, j) => m.classList.toggle('on', i === j));
  a.addEventListener('click', () => $('#menu').close());
});

/* Bag */
const bag = (() => { try { return JSON.parse(localStorage.getItem('ss-bag')) || {}; } catch { return {}; } })();
function drawBag() {
  const ids = Object.keys(bag), n = ids.reduce((t, i) => t + bag[i], 0), total = ids.reduce((t, i) => t + bag[i] * products[i].price, 0);
  try { localStorage.setItem('ss-bag', JSON.stringify(bag)); } catch {}
  $('.bag-count').textContent = n;
  $('.bag-items').innerHTML = ids.length ? ids.map(i => { const p = products[i]; return `<div class="item"><img src="${img(p.thumb)}" alt=""><div><h3>${p.name}</h3><p>${p.size}</p><div class="qty"><button data-q="-1" data-id="${i}" aria-label="Remove one ${p.name}">−</button><span>${bag[i]}</span><button data-q="1" data-id="${i}" aria-label="Add one ${p.name}">+</button></div></div><p>${inr(p.price * bag[i])}</p></div>`; }).join('')
    : '<p class="empty">Nothing here yet. The Story Bundle is a good first page.</p><button class="btn btn-dark" data-add="story-bundle">Add the Story Bundle</button>';
  $('.bag-foot').hidden = !ids.length;
  $('.bag-foot').innerHTML = `<div class="row total"><span>Subtotal</span><span>${inr(total)}</span></div><p>₹100 off at checkout when you pay by UPI or prepaid.</p><button class="btn btn-dark" data-checkout>Checkout</button>`;
}
drawBag();
document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-q],[data-open],[data-close],[data-checkout]');
  if (e.target.matches('dialog')) return e.target.close();
  if (!t) return; const d = t.dataset;
  if (d.add) { bag[d.add] = (bag[d.add] || 0) + ('withqty' in d ? +$('.stepper output').value : 1); drawBag(); if (!$('#bag').open) $('#bag').showModal(); }
  if (d.q) { bag[d.id] += +d.q; if (bag[d.id] < 1) delete bag[d.id]; drawBag(); }
  if (d.open) $('#' + d.open).showModal();
  if ('close' in d) t.closest('dialog').close();
  if ('checkout' in d) t.textContent = 'Demo: connects to your Shopify checkout';
});
