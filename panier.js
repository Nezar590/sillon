/* Page panier : quantité, suppression, sous-total, livraison, total. */
(function () {
  'use strict';
  const { $ } = Shop;
  const root = $('#cart-root');

  async function draw() {
    let c;
    try { c = await CartView.resolve(); } catch { root.innerHTML = '<p class="note note--err">Impossible de charger le panier. Réessayez dans un instant.</p>'; return; }
    if (c.dropped && Shop.cart.items().length !== c.lines.length) {
      // Des articles ne correspondent plus au catalogue : on les retire proprement.
      const keep = c.lines.map((l) => ({ productId: l.p.id, color: l.c.id, model: l.m.id, qty: l.qty }));
      Shop.cart.clear(); keep.forEach((k) => Shop.cart.add(k));
    }
    if (!c.lines.length) {
      root.innerHTML = '<div class="empty"><h2 style="font-size:1.6rem">Votre panier est vide.</h2><p class="muted">Découvrez notre premier accessoire pour iPhone.</p><a class="btn" href="/boutique">Voir la boutique</a></div>';
      return;
    }
    const blocked = c.lines.some((l) => l.blocked);
    root.innerHTML = `<div class="cart"><div>${c.lines.map((l) => CartView.lineHTML(l, true)).join('')}</div>
      <aside class="summary" aria-label="Récapitulatif">${CartView.summary(c)}
        <a class="btn" style="width:100%" href="/commande" ${blocked ? 'aria-disabled="true"' : ''}>Passer la commande</a>
        <p class="muted" style="font-size:.82rem;margin:.9rem 0 0">${c.settings.demoMode ? 'Mode démonstration : la commande est enregistrée sans aucun paiement réel.' : 'Le paiement est effectué sur la page sécurisée de notre prestataire. Nous ne stockons aucune donnée bancaire.'}</p>
      </aside></div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const i = +b.closest('.line').dataset.i, it = Shop.cart.items()[i]; if (!it) return;
    if (b.dataset.act === 'rm') Shop.cart.remove(i);
    if (b.dataset.act === 'plus') Shop.cart.setQty(i, it.qty + 1);
    if (b.dataset.act === 'minus') Shop.cart.setQty(i, it.qty - 1);
  });
  document.addEventListener('cart:change', draw);
  draw();
})();
