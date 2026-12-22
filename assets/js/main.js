const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const img = n => `assets/img/${n}.webp`, inr = n => '₹' + n.toLocaleString('en-IN');
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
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

/* Chapters */
$('#chapters').innerHTML = Object.entries(products).filter(([, p]) => p.phases).map(([id, p]) => `
<section class="chapter c-${id}" id="${id}" data-tone="${id === 'library-date' ? 'dark' : 'light'}">
  <div class="chapter-in">
    <div class="stage">${p.phases.map(([ph, im], i) => `<img src="${img(im)}" alt="${i ? '' : p.name + ' bottle'}" class="${i ? '' : 'on'}">`).join('')}</div>
    <div class="leaf">
      <div><h2>${p.name}</h2><p class="leaf-text">${p.text}</p></div>
      <div class="unfold">
        <div class="phases" role="group" aria-label="How ${p.name} unfolds">${p.phases.map(([ph], i) => `<button aria-current="${!i}">${ph}</button>`).join('')}</div>
        <div class="notes">${p.phases.map(([, , n], i) => `<ul class="${i ? '' : 'on'}">${n.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}</div>
      </div>
      <div class="buy"><p class="price">${inr(p.price)} <s>${inr(p.was)}</s><span class="size">${p.size.replace(' extrait de parfum', ', extrait')}</span></p>
      <button class="btn btn-dark" data-add="${id}" aria-label="Add ${p.name} to bag">Add to bag</button></div>
    </div>
  </div>
</section>`).join('');
const chapters = $$('.chapter').map(el => ({ el, now: 0, imgs: $$('.stage img', el), btns: $$('.phases button', el), lists: $$('.notes ul', el), rail: $('.phases', el) }));
chapters.forEach(c => c.btns.forEach((b, i) => b.onclick = () => {
  const run = c.el.offsetHeight - innerHeight;
  scrollTo({ top: c.el.offsetTop + run * (i + .5) / 3 });
}));
function setPhase(c, n) {
  c.now = n;
  c.imgs.forEach((im, i) => im.classList.toggle('on', i <= n));
  c.lists.forEach((l, i) => l.classList.toggle('on', i === n));
  c.btns.forEach((b, i) => b.setAttribute('aria-current', i === n));
}

/* Scroll-driven work, one rAF */
const scrub = $('.scrub');
scrub.innerHTML = scrub.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const words = $$('span', scrub), craft = $('.craft-img'), heroImg = $('.hero-img'), nav = $('.nav');
const toned = $$('main > section, .chapter, .craft-img, footer');
let last = scrollY, queued = false;
function frame() {
  queued = false;
  const vh = innerHeight, y = scrollY;
  const s = scrub.getBoundingClientRect(), sp = clamp((vh * .82 - s.top) / (s.height + vh * .3));
  words.forEach((w, i) => w.style.setProperty('--o', clamp(sp * (words.length + 4) - i, .14)));
  for (const c of chapters) {
    const r = c.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
    const p = clamp(-r.top / (r.height - vh)); c.rail.style.setProperty('--p', p);
    const n = Math.min(2, Math.floor(p * 3)); if (n !== c.now) setPhase(c, n);
  }
  const cr = craft.getBoundingClientRect(); if (!calm) craft.style.setProperty('--y', clamp((vh - cr.top) / (vh + cr.height)));
  if (!calm && y < vh && innerWidth > 820) heroImg.style.transform = `translateY(${y * .22}px)`;
  let tone = 'dark'; for (const t of toned) { const r = t.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) tone = t.dataset.tone; }
  nav.dataset.tone = tone;
  nav.classList.toggle('solid', y > vh * .8);
  if (Math.abs(y - last) > 6) { nav.classList.toggle('away', y > last && y > 120); last = y; }
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); frame();

/* Finder */
const people = {
  dreamer: ['first-blush', 'For the Dreamer, stepping into something new.'],
  thinker: ['library-date', 'For the Thinker, who finds meaning in the moments between the words.'],
  explorer: ['the-unwritten', 'For the Explorer, who makes their own way.']
};
const moods = [['Starting fresh', 'dreamer'], ['Falling in love', 'thinker'], ['Finding myself', 'dreamer'], ['Feeling free', 'explorer'], ['Making memories', 'thinker'], ['Chasing dreams', 'explorer']];
$('.moods').innerHTML = moods.map(([m]) => `<button>${m}</button>`).join('');
$('.finder-imgs').innerHTML = Object.keys(people).map(k => `<img src="${img(k)}" data-k="${k}" alt="${products[people[k][0]].name}" loading="lazy">`).join('');
let mood = -1;
function pick(i) {
  if (i === mood) return; mood = i;
  const k = moods[i][1], [id, line] = people[k];
  $$('.moods button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  $$('.finder-imgs img').forEach(m => { m.classList.toggle('on', m.dataset.k === k); m.ariaHidden = m.dataset.k !== k; });
  $('.finder-card').innerHTML = `<p><strong>${products[id].name}</strong>${line}</p><a class="link" href="#${id}">Read it</a>`;
}
$$('.moods button').forEach((b, i) => { b.onclick = () => pick(i); b.onpointerenter = e => e.pointerType === 'mouse' && pick(i); });
pick(0);

/* Films */
$('.reel').innerHTML = ['First Blush', 'First Blush', 'The Unwritten', 'Story Bundle'].map((n, i) =>
  `<button class="film" aria-label="Film ${i + 1}, toggle sound"><video src="assets/video/film-${i + 1}.mp4" poster="assets/video/film-${i + 1}.jpg" muted loop playsinline preload="none"></video><span>Tap for sound</span></button>`).join('');
const vids = $$('.film video');
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && !calm ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .3 });
vids.forEach(v => { seen.observe(v); v.parentNode.onclick = () => {
  const on = v.muted; vids.forEach(o => { o.muted = true; o.nextElementSibling.textContent = 'Tap for sound'; });
  v.muted = !on; if (on) v.nextElementSibling.textContent = 'Mute'; v.play();
}; });

/* Voices */
const voices = [
  ['Nikhil Saini', 'First Blush feels fresh, clean and effortless. It’s the kind of scent I’d reach for every morning without thinking twice.'],
  ['Harsh Vyas', 'Library Date has this warm, comforting feeling that makes you want to stay a little longer. The coffee and hazelnut notes really stand out.'],
  ['Deepak Rathore', 'The Unwritten is sharp and magnetic. I wore it to a pitch and it stayed with me all night.'],
  ['Manish Choudhary', 'The scent feels elegant, personal, and unlike anything else sitting on my shelf.'],
  ['Ritu Saxena', 'Beautifully balanced and long-lasting. I kept catching little traces of it throughout the day.'],
  ['Nisha Jain', 'Warm, memorable, and effortless. It has quickly become the fragrance I reach for most.']
];
const quote = $('blockquote');
$('.names').innerHTML = voices.map(v => `<button>${v[0]}</button>`).join('');
function say(i) {
  $$('.names button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  quote.classList.add('swap');
  setTimeout(() => { $('p', quote).textContent = `“${voices[i][1]}”`; quote.classList.remove('swap'); }, calm ? 0 : 320);
}
$$('.names button').forEach((b, i) => b.onclick = () => say(i)); say(2);

/* Menu */
const links = [['First Blush', '#first-blush', 'dreamer'], ['Library Date', '#library-date', 'thinker'], ['The Unwritten', '#the-unwritten', 'explorer'], ['Story Bundle', '#bundle', 'glass']];
$('.menu nav').innerHTML = links.map(l => `<a href="${l[1]}">${l[0]}</a>`).join('') + '<a class="minor" href="#finder">Find your chapter</a><a class="minor" href="#craft">The craft</a><a class="minor" href="#story">Our story</a><a class="minor" href="#faq">Questions</a>';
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
