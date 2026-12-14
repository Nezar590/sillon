/* Calcul et affichage du panier (partagé par /panier et /commande). Le serveur recalcule toujours les prix : ce code ne sert qu'à l'affichage. */
window.CartView = (function () {
  'use strict';
  const { esc, fmt } = Shop;

  async function resolve() {
    const [ps, st] = await Promise.all([Shop.products(), Shop.settings()]);
    const raw = Shop.cart.items();
    const lines = []; let dropped = false;
    raw.forEach((it, index) => {
      const p = ps.find((x) => x.id === it.productId);
      const m = p && p.compatibility.find((x) => x.id === it.model);
      const c = p && p.colors.find((x) => x.id === it.color);
      if (!p || !m || !c) { dropped = true; return; }
      lines.push({ index, p, m, c, qty: it.qty, unit: p.priceCents, blocked: !m.validated && !st.allowUnvalidatedModelsInTest });
    });
    const subtotal = lines.reduce((n, l) => n + l.unit * l.qty, 0);
    const sh = st.shipping || {};
    const shipping = sh.flatFeeCents == null ? null : (sh.freeOverCents != null && subtotal >= sh.freeOverCents ? 0 : sh.flatFeeCents);
    return { lines, subtotal, shipping, total: subtotal + (shipping || 0), settings: st, dropped, provisional: lines.some((l) => l.p.priceProvisional) };
  }

  function summary(c) {
    const ship = c.shipping == null ? '<span class="tbd">communiqués avant le lancement</span>' : (c.shipping === 0 ? 'Offerts' : fmt(c.shipping));
    return `<dl>
      <div class="row"><dt>Sous-total</dt><dd style="margin:0">${fmt(c.subtotal)}</dd></div>
      <div class="row"><dt>Livraison</dt><dd style="margin:0;text-align:right">${ship}</dd></div>
      <div class="row total"><dt>Total</dt><dd style="margin:0">${fmt(c.total)}</dd></div>
    </dl>${c.provisional ? '<p class="note" style="font-size:.85rem">Prix provisoire : il sera confirmé avant l’ouverture des commandes.</p>' : ''}`;
  }

  function lineHTML(l, editable) {
    return `<div class="line" data-i="${l.index}">
      <div class="line__art">${ProductArt.svg('dos').replace(/ alt="[^"]*"/, ' alt=""')}</div>
      <div>
        <h3><a href="/produit/${esc(l.p.slug)}" style="text-decoration:none">${esc(l.p.name)}</a></h3>
        <p class="muted" style="margin:0;font-size:.92rem">${esc(l.m.label)} · ${esc(l.c.label)}</p>
        ${l.m.validated ? '' : '<p style="margin:.3rem 0 0"><span class="tag tag--warn">Compatibilité à valider</span></p>'}
        ${l.blocked ? '<p class="note note--err" style="margin:.5rem 0 0;font-size:.85rem">Ce modèle n’est pas encore disponible. Retirez-le ou choisissez-en un autre.</p>' : ''}
        ${editable ? `<button class="rm" type="button" data-act="rm">Supprimer</button>` : `<span class="muted" style="font-size:.9rem">Quantité : ${l.qty}</span>`}
      </div>
      <div style="text-align:right">
        ${editable ? `<div class="qty" role="group" aria-label="Quantité"><button type="button" data-act="minus" aria-label="Diminuer">−</button><output>${l.qty}</output><button type="button" data-act="plus" aria-label="Augmenter">+</button></div>` : ''}
        <p style="margin:.6rem 0 0;font-weight:600">${fmt(l.unit * l.qty)}</p>
      </div>
    </div>`;
  }
  return { resolve, summary, lineHTML };
})();
