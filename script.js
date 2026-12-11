/* =========================================================
   CybernetLab — interazioni e globo 3D (WebGL puro, nessuna libreria)
   ========================================================= */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) document.documentElement.classList.add('reduce');
let AC = null, master = null, ambiente = null, suoniOn = false, ultimoSuono = {};

/* ---------------- icone ---------------- */
const icons = {
 brain:'<path class="draw" d="M12 5c-3-4-7-1-7 2-4 0-5 5-2 7-3 4 0 8 4 7 1 3 5 3 5 0V5Zm0 0c3-4 7-1 7 2 4 0 5 5 2 7 3 4 0 8-4 7-1 3-5 3-5 0"/><path class="draw" d="m7 8 2 2-2 3m10-5-2 2 2 3M7 17l2-1m8 1-2-1"/>',
 monitor:'<rect class="draw" x="2" y="3" width="20" height="14" rx="2"/><path class="draw" d="M8 21h8M12 17v4"/>',
 database:'<ellipse class="draw" cx="12" cy="5" rx="8" ry="3"/><path class="draw" d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
 eye:'<path class="draw" d="M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12Z"/><circle class="draw" cx="12" cy="12" r="3.5"/>',
 net:'<circle class="draw" cx="12" cy="12" r="2.6"/><circle class="draw" cx="4" cy="5" r="2"/><circle class="draw" cx="20" cy="5" r="2"/><circle class="draw" cx="4" cy="19" r="2"/><circle class="draw" cx="20" cy="19" r="2"/><path class="draw" d="M6 6.5 10 10m4 0 4-3.5M6 17.5l4-3.5m4 0 4 3.5"/>',
 home:'<path class="draw" d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/><path class="draw" d="M17 3.5a7 7 0 0 1 3 2.2M15.5 6a4 4 0 0 1 2 1.4"/>',
 bulb:'<path d="M8 17c0-4-4-4-4-9a8 8 0 0 1 16 0c0 5-4 5-4 9ZM8 20h8m-6 3h4"/>',
 pen:'<path d="m3 16 13-13c3-3 6 1 4 3L7 20l-5 2 1-6ZM14 5l5 5"/>',
 code:'<path d="m7 5-6 7 6 7m10-14 6 7-6 7M14 2 10 22"/>',
 chart:'<path d="M3 14h4v8H3zm7-10h4v18h-4zm7 5h4v13h-4z"/>',
 cloud:'<path d="M6 20a5 5 0 0 1-1-10 7 7 0 0 1 14-1 5.5 5.5 0 0 1 0 11Z"/>',
 layers:'<path d="m12 2 10 6-10 6L2 8 12 2ZM2 13l10 6 10-6M2 18l10 6 10-6"/>',
 gear:'<path d="m10 2-.5 3-3 1-2-1-2 3 2 2v4l-2 2 2 3 3-1 2 1 .5 3h4l.5-3 3-1 2 1 2-3-2-2v-4l2-2-2-3-3 1-2-1-.5-3Z"/><circle cx="12" cy="12" r="3"/>',
 wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1.2"/>'
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
$$('.service-ico').forEach(el => {
  el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[el.dataset.ico] || ''}</svg>`;
  $$('.draw', el).forEach(p => { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {} });
});
const steps = [['bulb','Idea','Ascoltiamo, analizziamo e definiamo il potenziale.'],['pen','Design','Trasformiamo l’idea in un’esperienza concreta.'],['code','Build','Sviluppiamo soluzioni solide, scalabili e di qualità.'],['chart','Evolve','Monitoriamo, miglioriamo, facciamo crescere.']];
const stepsEl = $('.steps');
if (stepsEl) stepsEl.innerHTML = steps.map(([i,t,d],n)=>`<article class="step"><div class="step-icon">${icon(i)}</div><span class="step-number">0${n+1}</span><h3>${t}</h3><p>${d}</p></article>`).join('');
const techEl = $('.technologies');
if (techEl) techEl.innerHTML = [['brain','Intelligenza Artificiale'],['gear','Automazione'],['cloud','Cloud Software'],['chart','Data Analysis'],['wifi','Reti e Wi-Fi'],['layers','Piattaforme Digitali']].map(([i,t])=>`<div class="technology">${icon(i)}${t}</div>`).join('');
const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

/* ---------------- menu ---------------- */
const menuButton = $('.menu-toggle'), navigation = $('#navigation');
const chiudiMenu = () => { navigation.classList.remove('open'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Apri menu'); };
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', open); menuButton.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu'); navigation.classList.toggle('open', open); });
$$('a', navigation).forEach(a => a.addEventListener('click', chiudiMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudiMenu(); });

/* ---------------- progetti: finestra e carosello ---------------- */
const projectData = {
 fielddesk:{title:'FieldDesk AI',description:'Web app in sviluppo per imprese tecniche, di installazione e manutenzione. Riunisce la pianificazione degli interventi, la gestione di tecnici e squadre, clienti, materiali e magazzino, preventivi, fatture amministrative e rapportini. Include accessi per ruolo e ambienti separati per azienda. L’immagine mostra il concept del progetto; la distribuzione attuale è locale e le app native Android e iOS non sono ancora pubblicate.',tags:['Web app','Pianificazione','Squadre','Magazzino','Documenti','In sviluppo']},
 scan:{title:'Vault Scan',description:'Dal mondo fisico al digitale: scansione e computer vision per analizzare le carte da collezione e trasformarle in informazioni digitali.',tags:['Scanning','Computer Vision','AI Analysis']}
};
const dialog = $('#project-dialog');
$$('[data-project]').forEach(b => b.addEventListener('click', () => {
  const p = projectData[b.dataset.project]; if (!p) return;
  $('#dialog-title').textContent = p.title; $('#dialog-description').textContent = p.description;
  $('#dialog-tags').innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
  dialog.setAttribute('aria-labelledby','dialog-title'); dialog.showModal(); document.body.classList.add('modal-open');
}));
$$('dialog').forEach(d => {
  $('.close', d).addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } });
  d.addEventListener('close', () => document.body.classList.remove('modal-open'));
});
const dc = $('#dialog-contact'); if (dc) dc.addEventListener('click', () => dialog.close());
/* ---------------- PROGETTI: scorrimento orizzontale fissato + coverflow 3D ---------------- */
const grid = $('#project-grid'), prjSec = $('#progetti'), prjCards = () => $$('.project-card', grid);
const prjN = $('#prj-n'), prjTot = $('#prj-tot'), prjBar = $('.project-progress'), bgWord = $('.projects-bgword');
const fissa = () => !reduce && innerWidth > 900 && matchMedia('(hover: hover)').matches;
let prjAttiva = -1;
function impostaProgetti() {
  const n = prjCards().length; prjTot.textContent = String(n).padStart(2, '0');
  if (fissa()) {
    prjSec.classList.add('fissa');
    const card = prjCards()[0], step = card ? card.offsetWidth + 26 : 460;
    prjSec.style.height = (innerHeight + step * (n - 1) * 1.15) + 'px';   // più progetti = più scroll
  } else { prjSec.classList.remove('fissa'); prjSec.style.height = ''; grid.style.removeProperty('--tx'); }
}
function animaProgetti() {
  const cards = prjCards(); if (!cards.length) return;
  const vw = innerWidth; let p;
  if (prjSec.classList.contains('fissa')) {
    const r = prjSec.getBoundingClientRect(), tot = prjSec.offsetHeight - innerHeight;
    p = clamp(-r.top / Math.max(1, tot));
    const first = cards[0], last = cards[cards.length - 1];
    const span = (last.offsetLeft + last.offsetWidth / 2) - (first.offsetLeft + first.offsetWidth / 2);
    grid.style.setProperty('--tx', (-p * span) + 'px');
  } else p = clamp(grid.scrollLeft / Math.max(1, grid.scrollWidth - grid.clientWidth));
  if (bgWord) bgWord.style.setProperty('--bx', (-p * 35) + 'vw');
  if (prjBar) prjBar.style.setProperty('--pp', p.toFixed(4));
  let best = 0, bestD = 1e9;
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, d = (cx - vw / 2) / vw;
    const ad = Math.min(Math.abs(d), 1.2);
    if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
    if (reduce) return;
    c.style.transform = `translate3d(0,${ad * 40}px,${-ad * 260}px) rotateY(${clamp(-d * 38, -40, 40)}deg) scale(${1 - ad * .12})`;
    c.style.opacity = (1 - ad * .55).toFixed(3);
    c.style.setProperty('--px', (d * -60) + 'px');
    c.style.setProperty('--sh', (d * 260 - 20) + '%');
  });
  if (best !== prjAttiva) {
    prjAttiva = best; cards.forEach((c, i) => c.classList.toggle('attiva', i === best));
    prjN.textContent = String(best + 1).padStart(2, '0');
    if (typeof suono === 'function') suono('hover');
  }
}
function vaiProgetto(i) {
  const cards = prjCards(), n = cards.length; i = (i + n) % n;
  if (prjSec.classList.contains('fissa')) {
    const tot = prjSec.offsetHeight - innerHeight, top = prjSec.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + tot * (i / Math.max(1, n - 1)) + 1, behavior: reduce ? 'auto' : 'smooth' });
  } else cards[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
}
$('#prev').addEventListener('click', () => vaiProgetto(prjAttiva - 1));
$('#next').addEventListener('click', () => vaiProgetto(prjAttiva + 1));
grid.addEventListener('scroll', () => requestAnimationFrame(animaProgetti), { passive: true });
grid.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); vaiProgetto(prjAttiva + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); vaiProgetto(prjAttiva - 1); } });
impostaProgetti(); addEventListener('resize', () => { impostaProgetti(); animaProgetti(); });
addEventListener('load', () => { impostaProgetti(); animaProgetti(); });

/* ---------------- LISTINO compatto: si vedono i primi 8, gli altri con «Mostra tutti» ---------------- */
(function () {
  const box = $('#pv-voci'); if (!box) return;
  const prepara = () => {
    const voci = $$('.pv-voce', box); if (voci.length <= 9 || box.dataset.compatto) return;
    box.dataset.compatto = '1';
    const quante = innerWidth < 600 ? 5 : 8;
    voci.forEach((v, i) => { if (i >= quante) v.classList.add('pv-nascosta'); });
    const b = document.createElement('button'); b.type = 'button'; b.className = 'button pv-altri';
    const testo = () => box.classList.contains('aperto') ? 'Mostra meno ↑' : `Mostra tutti i servizi (${voci.length}) ↓`;
    b.textContent = testo(); box.appendChild(b);
    b.addEventListener('click', () => { box.classList.toggle('aperto'); b.textContent = testo(); if (!box.classList.contains('aperto')) $('#preventivatore').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    box.addEventListener('change', e => { const l = e.target.closest('.pv-voce'); if (l && e.target.checked) l.classList.remove('pv-nascosta'); });
  };
  prepara(); new MutationObserver(prepara).observe(box, { childList: true });
})();

/* ---------------- voce di menu attiva ---------------- */
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('a', navigation).forEach(a => { const on = a.hash === '#' + e.target.id; a.classList.toggle('active', on); on ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'); });
}), { rootMargin: '-10% 0px -55% 0px' });
$$('main section[id]').forEach(s => secObs.observe(s));

/* ---------------- comparsa allo scroll ---------------- */
const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (el.closest('.services,.net-list') ? (i % 6) * 70 : 0) + 'ms'; revObs.observe(el); });
requestAnimationFrame(() => $('.hero-title').classList.add('in'));
$$('.hero-title .w').forEach((w, i) => w.style.transitionDelay = (120 + i * 110) + 'ms');

/* ---------------- inclinazione 3D delle card ---------------- */
if (!reduce && matchMedia('(hover: hover)').matches) {
  $$('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y2 = (e.clientY - r.top) / r.height;
      c.style.transform = `perspective(1100px) rotateX(${(.5 - y2) * 7}deg) rotateY(${(x - .5) * 9}deg) translateY(-4px)`;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y2 * 100 + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------------- parole che si accendono (chi siamo) ---------------- */
const aw = $('.about-words');
if (aw) aw.innerHTML = aw.textContent.trim().split(/\s+/).map(w => `<span class="aw">${w}</span>`).join(' ');
const awords = aw ? $$('.aw', aw) : [];

/* ---------------- pulsante «Avvisami» → oggetto del modulo ---------------- */
$$('[data-oggetto]').forEach(b => b.addEventListener('click', () => { const o = $('#contact-form-element [name="oggetto"]'); if (o && !o.value) o.value = b.dataset.oggetto; }));

/* ---------------- scroll: header, barra, eroe, metodo, parole ---------------- */
const header = $('#header'), bar = $('.scroll-bar'), hero = $('.hero'), heroContent = $('.hero-content'), statement = $('.hero-statement');
const tl = $('.timeline'), tlLine = $('.timeline-line'), stepEls = $$('.step');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => 1 - Math.pow(1 - t, 3);
let heroP = 0, ticking = false;
function onScroll() {
  ticking = false;
  const sy = scrollY, vh = innerHeight, docH = document.documentElement.scrollHeight - vh;
  header.classList.toggle('solid', sy > 30);
  bar.style.setProperty('--p', clamp(sy / docH).toFixed(4));
  const hh = hero.offsetHeight - vh;
  heroP = clamp(sy / Math.max(1, hh));
  if (!reduce) {
    const a = ease(clamp(heroP / .28));
    heroContent.style.opacity = (1 - a).toFixed(3);
    heroContent.style.transform = `translateY(${-a * 80}px) scale(${1 - a * .06})`;
    const b = ease(clamp((heroP - .62) / .22)) * (1 - ease(clamp((heroP - .95) / .05)));
    statement.style.opacity = b.toFixed(3);
    statement.style.transform = `translateY(${(1 - b) * 60}px)`;
  }
  if (tl) {
    const r = tl.getBoundingClientRect(), t = clamp((vh * .75 - r.top) / (r.height + vh * .2));
    tlLine.style.setProperty('--t', t.toFixed(3));
    stepEls.forEach((s, i) => s.classList.toggle('on', t >= i / stepEls.length + .02 || reduce));
  }
  animaProgetti();
  if (awords.length) {
    const r = aw.getBoundingClientRect(), t = clamp((vh * .85 - r.top) / (r.height + vh * .35));
    const n = Math.round(t * awords.length);
    awords.forEach((w, i) => w.classList.toggle('lit', i < n));
  }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------------- modulo contatti ---------------- */
const form = $('#contact-form-element'), status = $('#form-status');
if (form) {
  const btn = $('button[type="submit"]', form), orig = btn.innerHTML;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    status.textContent = 'Invio in corso…'; btn.disabled = true; btn.innerHTML = 'Invio…';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (r.ok) { form.reset(); status.textContent = 'Grazie! La tua richiesta è stata inviata correttamente.'; }
      else { const d = await r.json().catch(() => ({})); status.textContent = d.errors && d.errors.length ? d.errors.map(x => x.message).join(' ') : 'Non è stato possibile inviare la richiesta. Riprova tra poco.'; }
    } catch (err) { status.textContent = 'Errore di connessione. Controlla la rete e riprova.'; }
    finally { btn.disabled = false; btn.innerHTML = orig; }
  });
}

/* =========================================================
   SCIA COSMICA DEL MOUSE — particelle e nube (canvas 2D)
   ========================================================= */
const trail = $('#trail');
if (trail && !reduce && matchMedia('(hover: hover)').matches) {
  const ctx = trail.getContext('2d');
  let W2 = 0, H2 = 0, dpr2 = 1, parts = [], clouds = [], rings = [], attivo = false, lx = -1, ly = -1;
  const MAX = 420;
  function rs() { dpr2 = Math.min(devicePixelRatio || 1, 1.5); W2 = innerWidth; H2 = innerHeight; trail.width = W2 * dpr2; trail.height = H2 * dpr2; ctx.setTransform(dpr2, 0, 0, dpr2, 0, 0); }
  rs(); addEventListener('resize', rs);
  const colori = [[111,227,255],[35,136,255],[117,84,255],[180,140,255]];
  function scia(x, y, vx, vy, n) {
    for (let i = 0; i < n; i++) {
      if (parts.length >= MAX) parts.shift();
      const c = colori[(Math.random() * colori.length) | 0], a = Math.random() * Math.PI * 2, v = Math.random() * .6;
      parts.push({ x, y, vx: vx * .08 + Math.cos(a) * v, vy: vy * .08 + Math.sin(a) * v - .15, r: .8 + Math.random() * 2.2, life: 1, d: .012 + Math.random() * .018, c });
    }
    if (Math.random() < .35) clouds.push({ x, y, vx: vx * .02, vy: vy * .02, r: 30 + Math.random() * 50, life: 1, d: .006 + Math.random() * .006, c: colori[(Math.random() * 3) | 0] });
    if (clouds.length > 40) clouds.shift();
    if (!attivo) { attivo = true; requestAnimationFrame(disegna); }
  }
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX, y = e.clientY;
    if (lx < 0) { lx = x; ly = y; }
    const vx = x - lx, vy = y - ly, vel = Math.hypot(vx, vy);
    const passi = Math.min(6, Math.ceil(vel / 14));
    for (let k = 1; k <= passi; k++) scia(lx + vx * k / passi, ly + vy * k / passi, vx, vy, 2);
    lx = x; ly = y;
    if (typeof suono === 'function' && vel > 60) suono('scia', Math.min(1, vel / 220));
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, v = 2 + Math.random() * 3.5; parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1 + Math.random() * 2, life: 1, d: .018 + Math.random() * .015, c: colori[i % colori.length] }); }
    rings.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 });
    if (!attivo) { attivo = true; requestAnimationFrame(disegna); }
  }, { passive: true });
  function disegna() {
    ctx.clearRect(0, 0, W2, H2);
    ctx.globalCompositeOperation = 'lighter';
    clouds = clouds.filter(c => (c.life -= c.d) > 0);
    clouds.forEach(c => {
      c.x += c.vx; c.y += c.vy; c.r += .6;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
      g.addColorStop(0, `rgba(${c.c},${.10 * c.life})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill();
    });
    parts = parts.filter(p => (p.life -= p.d) > 0);
    parts.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vx *= .965; p.vy *= .965;
      const rr = p.r * (1.6 - p.life * .6);
      ctx.fillStyle = `rgba(${p.c},${p.life * .9})`; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(${p.c},${p.life * .18})`; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 3.2, 0, 7); ctx.fill();
    });
    rings = rings.filter(r => (r.life -= .03) > 0);
    rings.forEach(r => { r.r += 5; ctx.strokeStyle = `rgba(111,227,255,${r.life * .7})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke(); });
    if (parts.length || clouds.length || rings.length) requestAnimationFrame(disegna);
    else { attivo = false; ctx.clearRect(0, 0, W2, H2); }
  }
}

/* =========================================================
   SUONI CYBERNETICI — sintetizzati dal vivo (Web Audio), spenti finché non li attivi
   ========================================================= */
function audio() {
  if (AC) return AC;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  AC = new C(); master = AC.createGain(); master.gain.value = .55;
  const comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
  return AC;
}
let riverbero = null;
function rev() {
  if (riverbero) return riverbero;
  const len = AC.sampleRate * 2.6, ir = AC.createBuffer(2, len, AC.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  riverbero = AC.createConvolver(); riverbero.buffer = ir; const g = AC.createGain(); g.gain.value = .4; riverbero.connect(g); g.connect(master);
  return riverbero;
}
function tono(tipo, f1, f2, dur, vol, quando, att, wet) {
  const t = AC.currentTime + (quando || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || .006)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); if (wet) { const w = AC.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev()); }
  o.start(t); o.stop(t + dur + .05);
}
function rumore(dur, vol, f1, f2, wet) {
  const t = AC.currentTime, len = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), bq = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = buf; bq.type = 'bandpass'; bq.Q.value = 1.2; bq.frequency.setValueAtTime(f1, t); bq.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .4); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(bq); bq.connect(g); g.connect(master); if (wet) { const w = AC.createGain(); w.gain.value = wet; g.connect(w); w.connect(rev()); } s.start(t);
}
/* stile «Spazio profondo»: pulsazioni basse e calde, soffi d'aria, code lunghe */
function suono(nome, forza) {
  if (!suoniOn || !AC) return;
  const ora = performance.now(), minimo = { hover: 90, scia: 260, click: 60, sezione: 900 }[nome] || 60;
  if (ora - (ultimoSuono[nome] || 0) < minimo) return; ultimoSuono[nome] = ora;
  if (nome === 'hover') tono('sine', 220, 180, .25, .07, 0, .01, .4);
  else if (nome === 'click') { tono('sine', 110, 55, .5, .16, 0, .004); rumore(.4, .04, 800, 200, .6); }
  else if (nome === 'scia') rumore(.45, .008 + forza * .016, 300, 1400, .7);
  else if (nome === 'sezione') { rumore(1.4, .05, 150, 1800, .8); tono('sine', 65, 98, 1.4, .06, 0, .5, .6); }
  else if (nome === 'accendi') { tono('sine', 40, 80, 2, .14, 0, .6, .5); tono('triangle', 196, 196, 2.2, .03, .3, .8, .9); tono('triangle', 294, 294, 2.2, .025, .5, .8, .9); rumore(2, .03, 100, 3000, .9); }
}
/* sottofondo: la traccia «space» scelta da Marco, a volume basso, in loop; si scarica solo quando accendi i suoni */
let traccia = null, sfuma = 0;
const VOL_TRACCIA = .22;
function volumeA(v, ms, poi) {
  clearInterval(sfuma); const da = traccia.volume, t0 = performance.now();
  sfuma = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); traccia.volume = da + (v - da) * k; if (k >= 1) { clearInterval(sfuma); if (poi) poi(); } }, 50);
}
function avviaAmbiente() {
  if (ambiente) return;
  if (!traccia) { traccia = new Audio('assets/audio/space.mp3'); traccia.loop = true; traccia.volume = 0; }
  ambiente = true; traccia.play().catch(() => {}); volumeA(VOL_TRACCIA, 3000);
}
function fermaAmbiente() {
  if (!ambiente || !traccia) return; ambiente = null;
  volumeA(0, 1200, () => { if (!ambiente) traccia.pause(); });
}
document.addEventListener('visibilitychange', () => { if (!traccia) return; if (document.hidden) traccia.pause(); else if (ambiente) traccia.play().catch(() => {}); });
const st = $('#sound-toggle');
if (st) {
  let ricordato = false; try { ricordato = localStorage.getItem('cl_suoni') === '1'; } catch (e) {}
  const imposta = on => {
    suoniOn = on; st.setAttribute('aria-pressed', on); st.setAttribute('aria-label', on ? 'Disattiva i suoni' : 'Attiva i suoni');
    try { localStorage.setItem('cl_suoni', on ? '1' : '0'); } catch (e) {}
    if (on) { const a = audio(); if (!a) return; a.resume().then(() => { suono('accendi'); avviaAmbiente(); }).catch(() => {}); }
    else fermaAmbiente();
  };
  st.addEventListener('click', () => imposta(!suoniOn));
  // il browser permette l'audio solo dopo un gesto: se l'avevi acceso, si riaccende al primo clic
  if (ricordato) { st.classList.add('invita'); addEventListener('pointerdown', function primo(e) { removeEventListener('pointerdown', primo); if (!st.contains(e.target)) imposta(true); }, { once: true }); }
  else setTimeout(() => st.classList.add('invita'), 2500);
  $$('a, button, .service, .project-card, .argus-potere, .argus-piano, .pv-voce, .net-list li').forEach(el => el.addEventListener('pointerenter', () => suono('hover')));
  document.addEventListener('click', e => { if (e.target.closest('a, button, .pv-voce, input[type=checkbox]') && !st.contains(e.target)) suono('click'); });
  const secS = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) suono('sezione'); }), { threshold: .35 });
  $$('main > section[id], main > .argus-sezione').forEach(s => secS.observe(s));
}

/* =========================================================
   FILM ALLO SCROLL — fotogrammi del video (Terra → Italia) collegati allo scorrimento
   ========================================================= */
const film = $('#film');
function startFilm() {
  if (reduce || !film) return;
  const ctx = film.getContext('2d');
  const mob = innerWidth <= 760, N = 96, dir = mob ? 'assets/earth-m/' : 'assets/earth/';
  const imgs = new Array(N), pronti = new Array(N).fill(false);
  let caricati = 0, cur = 0, W = 0, H = 0, dpr = 1, disegnato = -1;
  const load = $('.film-load');
  function rs() { dpr = Math.min(devicePixelRatio || 1, 2); W = film.clientWidth; H = film.clientHeight; film.width = Math.round(W * dpr); film.height = Math.round(H * dpr); disegnato = -1; }
  rs(); addEventListener('resize', rs);
  function carica(i) {
    return new Promise(res => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { imgs[i] = im; pronti[i] = true; caricati++; load.style.setProperty('--l', caricati / N); if (caricati === N) load.classList.add('done'); res(); };
      im.onerror = res; im.src = dir + 'f' + String(i + 1).padStart(3, '0') + '.webp';
    });
  }
  // prima il primo fotogramma, poi uno ogni 8, poi tutti gli altri: lo scroll funziona subito e si fa via via più fluido
  const ordine = [0]; for (let i = 8; i < N; i += 8) ordine.push(i); ordine.push(N - 1);
  for (let i = 1; i < N; i++) if (ordine.indexOf(i) < 0) ordine.push(i);
  let k = 0; const vai = () => { if (k < ordine.length) carica(ordine[k++]).then(vai); };
  carica(0).then(() => { film.classList.add('on'); for (let j = 0; j < 4; j++) vai(); });
  function vicino(i) { if (pronti[i]) return i; for (let d = 1; d < N; d++) { if (i - d >= 0 && pronti[i - d]) return i - d; if (i + d < N && pronti[i + d]) return i + d; } return -1; }
  function disegna(i) {
    const j = vicino(i); if (j < 0 || j === disegnato) return; disegnato = j;
    const im = imgs[j], iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(film.width / iw, film.height / ih);
    const fx = mob ? .62 - (j / (N - 1)) * .2 : .5;           // su telefono la «camera» segue il globo e poi l'Italia
    const dw = iw * s, dh = ih * s, x = (film.width - dw) * fx, y = (film.height - dh) * .5;
    ctx.drawImage(im, x, y, dw, dh);
  }
  function loop() {
    const target = heroP * (N - 1);
    cur += (target - cur) * .18;
    if (Math.abs(target - cur) < .02) cur = target;
    disegna(Math.round(cur));
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
if (document.readyState === 'complete') startFilm(); else addEventListener('load', startFilm);
})();
