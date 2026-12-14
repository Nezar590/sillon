/* Page de succès : on vérifie côté serveur (jamais en se fiant à l'URL seule) que la commande est bien payée. */
(function () {
  'use strict';
  const { $, esc, fmt } = Shop;
  const root = $('#ok-root');
  const sid = new URLSearchParams(location.search).get('session_id');
  if (!sid) { root.innerHTML = '<h1>Commande introuvable</h1><p><a href="/boutique">Retour à la boutique</a></p>'; return; }
  let tries = 0;
  async function check() {
    try {
      const { order } = await Shop.api('GET', '/api/orders/verify?session_id=' + encodeURIComponent(sid));
      if (order.status === 'paid') {
        Shop.cart.clear();
        root.innerHTML = `<p class="eyebrow">Merci</p><h1 style="font-size:clamp(2rem,6vw,3.2rem)">Commande confirmée.</h1>
          <p class="lead">Numéro de commande : <strong>${esc(order.id)}</strong>. Total : ${fmt(order.total)}.</p>
          <p class="muted">${sid.startsWith('demo_') ? 'Commande de démonstration : rien n’a été débité ni expédié. Vous la retrouvez dans votre compte.' : 'Une confirmation vous sera envoyée par e-mail. Vous pouvez suivre cette commande depuis votre compte.'}</p>
          <div class="btn-row" style="justify-content:center;margin-top:2rem"><a class="btn" href="/compte">Mes commandes</a><a class="btn btn--ghost" href="/boutique">Continuer</a></div>`;
        return;
      }
      if (++tries < 6) { root.innerHTML = '<p class="muted">Paiement en cours de confirmation…</p>'; setTimeout(check, 2000); return; }
      root.innerHTML = '<h1 style="font-size:2rem">Paiement non confirmé</h1><p class="lead">Nous n’avons pas encore reçu la confirmation de votre paiement. Votre panier est conservé.</p><div class="btn-row" style="justify-content:center"><a class="btn" href="/panier">Retour au panier</a><a class="btn btn--ghost" href="/contact">Nous contacter</a></div>';
    } catch (e) {
      root.innerHTML = `<h1 style="font-size:2rem">Commande introuvable</h1><p class="lead">${esc(e.message)}</p><p><a href="/contact">Nous contacter</a></p>`;
    }
  }
  check();
})();
