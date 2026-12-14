/**
 * app.js — code commun à toutes les pages.
 * Expose window.Shop : données (réglages, produits), panier, API, toasts, visionneuse d'angles.
 */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (cents) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- Données & API ----------
  async function api(method, url, body) {
    const r = await fetch(url, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
    let data = null; try { data = await r.json(); } catch { /* corps vide */ }
    if (!r.ok) throw Object.assign(new Error(data?.message || 'Une erreur est survenue.'), { status: r.status, code: data?.error });
    return data;
  }
  let settingsP, productsP;
  const settings = () => settingsP || (settingsP = api('GET', '/api/settings'));
  const products = () => productsP || (productsP = api('GET', '/api/products').then((d) => d.products));

  // ---------- Panier (localStorage, avec repli mémoire) ----------
  const KEY = 'cart.v1';
  let mem = null;
  const readCart = () => {
    if (mem) return mem;
    try { const a = JSON.parse(localStorage.getItem(KEY)); mem = Array.isArray(a) ? a : []; } catch { mem = []; }
    return mem;
  };
  const writeCart = (a) => {
    mem = a;
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* navigation privée : panier conservé en mémoire seulement */ }
    paintBadge();
    document.dispatchEvent(new CustomEvent('cart:change'));
  };
  const same = (a, b) => a.productId === b.productId && a.color === b.color && a.model === b.model;
  const cart = {
    items: () => readCart().map((x) => ({ ...x })),
    count: () => readCart().reduce((n, x) => n + x.qty, 0),
    add(item) {
      const a = readCart().map((x) => ({ ...x })); const f = a.find((x) => same(x, item));
      if (f) f.qty = Math.min(10, f.qty + item.qty); else a.push({ ...item, qty: Math.min(10, item.qty) });
      writeCart(a);
    },
    setQty(i, q) { const a = readCart().map((x) => ({ ...x })); if (!a[i]) return; a[i].qty = Math.max(1, Math.min(10, q)); writeCart(a); },
    remove(i) { const a = readCart().filter((_, j) => j !== i); writeCart(a); },
    clear() { writeCart([]); }
  };
  function paintBadge() {
    const b = $('#cart-badge'); if (!b) return;
    const n = cart.count(); b.textContent = n; b.hidden = n === 0;
    const link = b.closest('a'); if (link) link.setAttribute('aria-label', n ? `Panier, ${n} article${n > 1 ? 's' : ''}` : 'Panier');
  }

  // ---------- Toast ----------
  let toastT;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('is-on'), 3200);
  }

  // ---------- Visionneuse d'angles (galerie interactive, sans fausse 3D) ----------
  function mountViewer(root, opts = {}) {
    const views = opts.views || ProductArt.VIEWS;
    const stage = $('.viewer__stage', root), thumbs = $('.thumbs', root);
    let i = Math.max(0, views.findIndex((v) => v.id === (opts.start || 'back')));
    const cap = document.createElement('span'); cap.className = 'viewer__cap'; cap.setAttribute('aria-live', 'polite');
    stage.append(cap);
    thumbs.innerHTML = views.map((v, k) =>
      `<button type="button" class="thumb" data-i="${k}" aria-pressed="false" aria-label="${esc(v.label)}">${ProductArt.svg(v.id).replace(/ alt="[^"]*"/, ' alt=""')}</button>`).join('');
    function show(n, instant) {
      i = (n + views.length) % views.length;
      const old = $('img', stage);
      const paint = () => {
        old && old.remove();
        stage.insertAdjacentHTML('afterbegin', ProductArt.svg(views[i].id, opts));
        const s = $('img', stage); if (!instant && !reduceMotion) { s.classList.add('is-out'); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove('is-out'))); }
        cap.textContent = views[i].label;
      };
      if (old && !instant && !reduceMotion) { old.classList.add('is-out'); setTimeout(paint, 170); } else paint();
      $$('.thumb', thumbs).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    }
    thumbs.addEventListener('click', (e) => { const b = e.target.closest('.thumb'); if (b) show(+b.dataset.i); });
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group'); stage.setAttribute('aria-roledescription', 'carrousel');
    stage.setAttribute('aria-label', 'Vues du produit. Flèches gauche et droite pour changer d’angle.');
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); } });
    let x0 = null;
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    stage.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); });
    stage.addEventListener('pointercancel', () => { x0 = null; });
    show(i, true);
    return { show };
  }

  // ---------- Révélation au scroll ----------
  function initReveal() {
    const els = $$('.reveal'); if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
  }

  // ---------- En-tête, recherche, pied de page ----------
  function initChrome() {
    const header = $('#header');
    if (header) { const f = () => header.classList.toggle('is-scrolled', scrollY > 8); f(); addEventListener('scroll', f, { passive: true }); }
    const burger = $('#burger'), nav = $('#nav');
    if (burger && nav) {
      const set = (open) => { nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); };
      burger.addEventListener('click', () => set(!nav.classList.contains('is-open')));
      nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
      addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    }
    const here = location.pathname.replace(/\/+$/, '') || '/';
    $$('#nav a').forEach((a) => { const p = a.getAttribute('href'); if (p === here || (p !== '/' && !p.includes('#') && here.startsWith(p))) a.setAttribute('aria-current', 'page'); });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    paintBadge();

    settings().then((s) => {
      if (s.launchNotice) {
        const d = document.createElement('div'); d.className = 'notice'; d.setAttribute('role', 'note'); d.textContent = s.launchNotice;
        document.body.prepend(d);
      }
      const soc = $('#footer-social');
      if (soc) {
        const names = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
        const li = Object.entries(s.social || {}).filter(([, u]) => u).map(([k, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${names[k] || esc(k)}</a></li>`);
        soc.innerHTML = li.length ? li.join('') : '<li class="muted">Réseaux sociaux : bientôt</li>';
      }
    }).catch(() => {});

    // Recherche (pages + produits)
    const dlg = $('#search'), btn = $('#search-btn');
    if (dlg && btn && typeof dlg.showModal === 'function') {
      const input = $('input', dlg), list = $('ul', dlg);
      const pages = [
        ['Accueil', '/', 'accueil marque'], ['Boutique', '/boutique', 'acheter produit catalogue'], ['Notre concept', '/#concept', 'trois fonctions coque porte-cartes batterie'],
        ['Technologie magnétique', '/#technologie', 'aimant magsafe module amovible'], ['Batterie', '/#batterie', 'usb-c led energie recharge'],
        ['À propos', '/a-propos', 'marque histoire'], ['FAQ', '/faq', 'questions aide'], ['Livraison et retours', '/livraison-retours', 'expédition remboursement retour'],
        ['Contact', '/contact', 'message aide support'], ['Panier', '/panier', 'commande'], ['Mon compte', '/compte', 'connexion commandes']
      ];
      const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      let idx = pages.map(([t, u, k]) => ({ t, u, k }));
      products().then((ps) => { idx = idx.concat(ps.map((p) => ({ t: p.name, u: '/produit/' + p.slug, k: p.shortDescription + ' produit' }))); }).catch(() => {});
      const draw = () => {
        const q = norm(input.value.trim());
        const r = idx.filter((x) => !q || norm(x.t + ' ' + x.k).includes(q)).slice(0, 8);
        list.innerHTML = r.length ? r.map((x) => `<li><a href="${esc(x.u)}">${esc(x.t)}</a></li>`).join('') : '<li class="muted" style="padding:.75rem 1rem">Aucun résultat.</li>';
      };
      btn.addEventListener('click', () => { dlg.showModal(); input.value = ''; draw(); input.focus(); });
      input.addEventListener('input', draw);
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      list.addEventListener('click', (e) => { if (e.target.closest('a')) dlg.close(); });
    } else if (btn) btn.hidden = true;
  }

  window.Shop = { $, $$, fmt, esc, api, settings, products, cart, toast, mountViewer, reduceMotion };
  document.addEventListener('DOMContentLoaded', () => { initChrome(); initReveal(); });
  addEventListener('storage', (e) => { if (e.key === KEY) { mem = null; paintBadge(); document.dispatchEvent(new CustomEvent('cart:change')); } });
})();
