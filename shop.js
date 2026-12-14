/* Page boutique : une carte par produit de data/products.json (ajoutez un produit dans ce fichier : il apparaît ici). */
(function () {
  'use strict';
  const { $, esc, fmt } = Shop;
  Shop.products().then((ps) => {
    $('#catalog').innerHTML = ps.map((p) => {
      const ok = p.compatibility.filter((m) => m.validated).length;
      return `<a class="product-card reveal is-in" href="/produit/${esc(p.slug)}" aria-label="${esc(p.name)}">
        <div class="product-card__art">${ProductArt.svg('dos').replace(/ alt="[^"]*"/, ' alt=""')}</div>
        <div class="product-card__body">
          <h2 style="font-size:1.4rem;margin-bottom:.3rem">${esc(p.name)}</h2>
          <p class="muted" style="margin-bottom:.8rem">${esc(p.shortDescription)}</p>
          <p class="price">${fmt(p.priceCents)}${p.priceProvisional ? '<small>prix provisoire</small>' : ''}</p>
          <div class="swatches" aria-label="Couleurs disponibles" style="margin:.8rem 0">${p.colors.map((c) => `<span class="swatch" style="--c:${esc(c.hex)}" title="${esc(c.label)}" role="img" aria-label="${esc(c.label)}"></span>`).join('')}</div>
          <p style="font-size:.88rem;margin-bottom:1.1rem"><span class="tag ${ok ? 'tag--ok' : 'tag--warn'}">${ok ? ok + ' modèle' + (ok > 1 ? 's' : '') + ' validé' + (ok > 1 ? 's' : '') : 'Compatibilité en cours de validation'}</span></p>
          <span class="btn btn--sm">Découvrir</span>
        </div></a>`;
    }).join('') || '<p>Aucun produit pour le moment.</p>';
  }).catch(() => { $('#catalog').innerHTML = '<p class="note note--err">Impossible de charger le catalogue. Réessayez dans un instant.</p>'; });
})();
