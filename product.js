/* Fiche produit : tout vient de data/products.json et data/settings.json. */
(function () {
  'use strict';
  const { $, esc, fmt } = Shop;
  const slug = $('main').dataset.slug;

  Promise.all([Shop.products(), Shop.settings()]).then(([ps, st]) => {
    const p = ps.find((x) => x.slug === slug);
    if (!p) { $('#pdp').innerHTML = '<p class="note note--err">Produit introuvable.</p>'; return; }
    init(p, st);
  }).catch(() => { $('#pdp').innerHTML = '<p class="note note--err">Impossible de charger le produit. Réessayez dans un instant.</p>'; });

  function init(p, st) {
    Shop.mountViewer($('#viewer'), { views: ProductArt.VIEWS.filter((v) => p.views.includes(v.id)) });
    $('#tagline').textContent = p.tagline;
    $('#price').innerHTML = fmt(p.priceCents) + (p.priceProvisional ? ' <small>prix provisoire</small>' : '');
    if (p.priceProvisional) { const n = $('#price-note'); n.hidden = false; n.textContent = 'Ce prix est provisoire et sera confirmé avant l’ouverture des commandes.'; }

    // Couleurs
    let color = p.colors[0].id;
    const cWrap = $('#colors');
    cWrap.innerHTML = p.colors.map((c) => `<button type="button" class="swatch" style="--c:${esc(c.hex)}" data-id="${esc(c.id)}" aria-pressed="${c.id === color}" aria-label="${esc(c.label)}"></button>`).join('');
    const paintColor = () => { $('#color-name').textContent = p.colors.find((c) => c.id === color).label; };
    cWrap.addEventListener('click', (e) => { const b = e.target.closest('.swatch'); if (!b) return; color = b.dataset.id; cWrap.querySelectorAll('.swatch').forEach((s) => s.setAttribute('aria-pressed', String(s === b))); paintColor(); });
    paintColor();

    // Modèles : aucun n'est présenté comme compatible tant qu'il n'est pas validé
    const sel = $('#model');
    const fams = [...new Set(p.compatibility.map((m) => m.family))];
    sel.insertAdjacentHTML('beforeend', fams.map((f) => `<optgroup label="${esc(f)}">${p.compatibility.filter((m) => m.family === f).map((m) => {
      const blocked = !m.validated && !st.allowUnvalidatedModelsInTest;
      return `<option value="${esc(m.id)}" ${blocked ? 'disabled' : ''}>${esc(m.label)}${m.validated ? '' : blocked ? ' — bientôt' : ' — compatibilité à valider'}</option>`;
    }).join('')}</optgroup>`).join(''));
    const hint = () => {
      const m = p.compatibility.find((x) => x.id === sel.value);
      $('#model-hint').textContent = m && !m.validated ? 'La compatibilité avec ce modèle n’est pas encore validée (mode préparation).' : '';
    };
    sel.addEventListener('change', () => { $('#model-err').textContent = ''; sel.removeAttribute('aria-invalid'); hint(); });

    // Quantité
    let qty = 1; const q = $('#q');
    $('#q-minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); q.textContent = qty; });
    $('#q-plus').addEventListener('click', () => { qty = Math.min(10, qty + 1); q.textContent = qty; });

    $('#buy').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!sel.value) { sel.setAttribute('aria-invalid', 'true'); $('#model-err').textContent = 'Choisissez votre modèle d’iPhone pour continuer.'; sel.focus(); return; }
      Shop.cart.add({ productId: p.id, color, model: sel.value, qty });
      const btn = $('#add'); const t = btn.textContent; btn.textContent = 'Ajouté ✓'; setTimeout(() => { btn.textContent = t; }, 1600);
      Shop.toast('Ajouté au panier.');
    });

    // Blocs d'information
    const spec = (s) => `<tr><th scope="row">${esc(s.label)}</th><td>${s.value == null || s.value === '' ? '<span class="tbd">À déterminer</span>' : esc(s.value) + (s.unit ? ' ' + esc(s.unit) : '')}</td></tr>`;
    const ship = st.shipping || {}, ret = st.returns || {};
    const tbd = (v, fallback) => (v == null || v === '' ? `<span class="tbd">${fallback}</span>` : esc(v));
    const acc = (id, title, body, open) => `<details class="acc" id="${id}" ${open ? 'open' : ''}><summary>${title}</summary><div class="acc__body">${body}</div></details>`;
    $('#accordions').innerHTML = [
      acc('description', 'Description', p.description.map((t) => `<p>${esc(t)}</p>`).join(''), true),
      acc('fonctions', 'Fonctionnalités', `<ul>${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`),
      acc('specs', 'Caractéristiques techniques', `<table class="specs"><tbody>${p.specs.map(spec).join('')}</tbody></table><p class="muted" style="font-size:.88rem;margin-top:.8rem">Les valeurs sont publiées uniquement une fois mesurées et vérifiées.</p>`),
      acc('compatibilite', 'Compatibilité iPhone', `<p>La compatibilité est validée pour chaque référence de coque. Aucun modèle n’est présenté comme compatible avant validation.</p><ul class="models">${p.compatibility.map((m) => `<li><span>${esc(m.label)}</span><span class="tag ${m.validated ? 'tag--ok' : 'tag--warn'}">${m.validated ? 'Validé' : 'À valider'}</span></li>`).join('')}</ul>`),
      acc('boite', 'Contenu de la boîte', `<ul>${p.box.map((b) => `<li>${esc(b)}</li>`).join('')}</ul><div style="margin-top:1rem">${ProductArt.svg('pack')}</div>`),
      acc('livraison', 'Livraison', `<p>Délai : ${tbd(ship.delayText, 'communiqué avant le lancement')}</p><p>Frais : ${ship.flatFeeCents == null ? '<span class="tbd">communiqués avant le lancement</span>' : (ship.flatFeeCents === 0 ? 'offerts' : fmt(ship.flatFeeCents))}</p><p><a href="/livraison-retours">Toutes les informations de livraison</a></p>`),
      acc('retours', 'Retours', `<p>Délai de retour : ${ret.windowDays == null ? '<span class="tbd">communiqué avant le lancement</span>' : esc(ret.windowDays) + ' jours'}</p><p><a href="/livraison-retours">Politique de retour et de remboursement</a></p>`),
      acc('faq', 'Questions fréquentes', `<p>La FAQ complète est <a href="/faq">ici</a>. Une question précise ? <a href="/contact">Écrivez-nous</a>.</p>`)
    ].join('');
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') { t.open = true; t.scrollIntoView(); } }
  }
})();
