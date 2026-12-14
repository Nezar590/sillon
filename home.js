/* Page d'accueil : hero, section "trois fonctions", visionneuse, animation magnétique, tableau batterie. */
(function () {
  'use strict';
  const { $, $$, esc, reduceMotion } = Shop;

  // Hero
  const fl = $('#hero-float');
  fl.innerHTML = ProductArt.svg('dos');
  const art = $('#hero-art');
  if (!reduceMotion && matchMedia('(pointer: fine)').matches) {
    art.addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      fl.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    art.addEventListener('pointerleave', () => { fl.style.transform = ''; });
  }

  // Trois fonctions : le visuel se met en évidence selon l'étape visible
  const stage = $('#trio-stage');
  const trio = { 1: 'dos', 2: 'cartes', 3: 'angle' };
$$('.trio__img', stage).forEach((d) => { d.innerHTML = ProductArt.svg(trio[d.dataset.for]); });
  const steps = $$('.step');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { steps.forEach((s) => s.classList.toggle('is-active', s === e.target)); stage.dataset.step = e.target.dataset.step; } });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
  }

  // Visionneuse
  Shop.mountViewer($('#viewer'));

  // Animation magnétique : pilotée par le scroll ET par un curseur accessible
  const mag = $('.mag'), range = $('#mag-range');
  $$('[data-art]', mag).forEach((el) => { el.innerHTML = ProductArt.parts[el.dataset.art](); });
  const setP = (p) => mag.style.setProperty('--p', p.toFixed(3));
  if (reduceMotion) { range.value = 100; setP(1); } else { setP(0); }
  range.addEventListener('input', () => { setP(range.value / 100); mag.dataset.manual = '1'; });
  if (!reduceMotion) {
    const st = $('#mag-stage');
    const onScroll = () => {
      if (mag.dataset.manual) return;
      const r = st.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55)));
      setP(p); range.value = Math.round(p * 100);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    // si la personne reprend le défilement longtemps après avoir utilisé le curseur, on rend la main au scroll
    range.addEventListener('change', () => { setTimeout(() => { delete mag.dataset.manual; }, 4000); });
  }

  // Détails LED / USB-C
  $('#ph-ports').innerHTML = ProductArt.svg('ports');
  $('#ph-detail').innerHTML = ProductArt.svg('detail');

  // Tableau batterie, piloté par data/products.json (valeurs null = « à déterminer »)
  Shop.products().then((ps) => {
    const p = ps[0]; if (!p) return;
    const keys = ['capacity', 'chargePower', 'chargeTime', 'runtime', 'dimensions', 'weight'];
    $('#battery-specs tbody').innerHTML = keys.map((k) => p.specs.find((s) => s.key === k)).filter(Boolean).map((s) =>
      `<tr><th scope="row">${esc(s.label)}</th><td>${s.value == null || s.value === '' ? '<span class="tbd">À déterminer</span>' : esc(s.value) + (s.unit ? ' ' + esc(s.unit) : '')}</td></tr>`).join('');
  }).catch(() => {});
})();
