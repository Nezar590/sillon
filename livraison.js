/* Livraison & retours : tout vient de data/settings.json. Une valeur null affiche « communiqué avant le lancement » : rien n'est inventé. */
(function () {
  'use strict';
  const { $, esc, fmt } = Shop;
  const tbd = (v, ok) => (v == null || v === '' ? '<span class="tbd">Communiqué avant le lancement</span>' : ok(v));
  Shop.settings().then((s) => {
    const sh = s.shipping || {}, r = s.returns || {};
    $('#ship-root').innerHTML = `
      <h2>Livraison</h2>
      <table class="specs"><tbody>
        <tr><th scope="row">Délai de livraison</th><td>${tbd(sh.delayText, esc)}</td></tr>
        <tr><th scope="row">Frais de livraison</th><td>${tbd(sh.flatFeeCents, (v) => (v === 0 ? 'Offerts' : fmt(v)))}</td></tr>
        <tr><th scope="row">Livraison offerte à partir de</th><td>${sh.freeOverCents == null ? 'Non applicable' : fmt(sh.freeOverCents)}</td></tr>
        <tr><th scope="row">Transporteur</th><td>${tbd(sh.carrier, esc)}</td></tr>
        <tr><th scope="row">Pays desservis</th><td>${esc((sh.countries || []).join(', ') || '—')}</td></tr>
      </tbody></table>
      <h2>Retours et remboursements</h2>
      <table class="specs"><tbody>
        <tr><th scope="row">Délai pour retourner un article</th><td>${tbd(r.windowDays, (v) => esc(v) + ' jours')}</td></tr>
        <tr><th scope="row">Conditions de retour</th><td>${tbd(r.conditionsText, esc)}</td></tr>
        <tr><th scope="row">Remboursement</th><td>${tbd(r.refundText, esc)}</td></tr>
      </tbody></table>
      <p class="muted" style="margin-top:1.5rem">Ces conditions seront précisées avant l’ouverture des commandes, dans le respect de la réglementation applicable à la vente à distance. Une question ? <a href="/contact">Contactez-nous</a>.</p>`;
  }).catch(() => { $('#ship-root').innerHTML = '<p class="note note--err">Impossible de charger ces informations.</p>'; });
})();
