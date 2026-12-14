/* Tunnel de commande : e-mail, acceptation des CGV, redirection vers Stripe Checkout.
   Le serveur recalcule les prix à partir du catalogue ; rien de sensible n'est géré ici. */
(function () {
  'use strict';
  const { $, esc } = Shop;
  const root = $('#co-root');

  async function init() {
    let c, me;
    try { [c, me] = await Promise.all([CartView.resolve(), Shop.api('GET', '/api/me')]); }
    catch { root.innerHTML = '<p class="note note--err">Impossible de charger la commande. Réessayez dans un instant.</p>'; return; }
    if (!c.lines.length) { root.innerHTML = '<div class="empty"><h2 style="font-size:1.6rem">Votre panier est vide.</h2><a class="btn" href="/boutique">Voir la boutique</a></div>'; return; }
    const user = me.user, st = c.settings, blocked = c.lines.some((l) => l.blocked);
    const off = !st.paymentsConfigured && !st.demoMode;

    root.innerHTML = `<div class="cart">
      <form id="co" novalidate>
        ${off ? '<p class="note" style="margin-bottom:1.5rem"><strong>Paiement non activé.</strong> Le paiement sera disponible prochainement. Votre panier est conservé.</p>' : st.demoMode ? '<p class="note note--info" style="margin-bottom:1.5rem"><strong>Mode démonstration.</strong> Projet de cours : aucune information bancaire n’est demandée et rien n’est débité. Votre commande sera simplement enregistrée.</p>' : (st.testMode ? '<p class="note note--info" style="margin-bottom:1.5rem"><strong>Mode test.</strong> Aucun vrai paiement : utilisez la carte de test Stripe 4242 4242 4242 4242, une date future et un CVC quelconque.</p>' : '')}
        ${blocked ? '<p class="note note--err" style="margin-bottom:1.5rem">Un article de votre panier concerne un modèle pas encore disponible. <a href="/panier">Modifier le panier</a></p>' : ''}
        <h2 style="font-size:1.4rem">Contact</h2>
        ${user ? `<p>Connecté en tant que <strong>${esc(user.email)}</strong>.</p>` : `<div class="field"><label for="email">Adresse e-mail</label><input id="email" type="email" autocomplete="email" required aria-describedby="email-err"><span class="err" id="email-err" role="alert"></span></div><p class="muted" style="font-size:.9rem">Vous avez un compte ? <a href="/compte">Connectez-vous</a> pour suivre vos commandes.</p>`}
        <h2 style="font-size:1.4rem;margin-top:2rem">Livraison et paiement</h2>
        <p class="muted">${st.demoMode ? 'En mode démonstration, aucune adresse ni information de paiement n’est demandée.' : 'Votre adresse de livraison et vos informations de paiement sont saisies à l’étape suivante, sur la page sécurisée de Stripe. Nous ne voyons ni ne stockons jamais votre carte bancaire.'}</p>
        <label class="check"><input type="checkbox" id="terms"><span>J’ai lu et j’accepte les <a href="/cgv" target="_blank" rel="noopener">conditions générales de vente</a> et la <a href="/confidentialite" target="_blank" rel="noopener">politique de confidentialité</a>.</span></label>
        <p class="err" id="co-err" role="alert" style="color:var(--danger);min-height:1.2em"></p>
        <button class="btn" type="submit" id="pay" style="width:100%" ${off || blocked ? 'disabled' : ''}>${st.demoMode ? 'Valider la commande' : 'Payer'} ${Shop.fmt(c.total)}</button>
      </form>
      <aside class="summary" aria-label="Récapitulatif">
        <h2 style="font-size:1.2rem">Votre commande</h2>
        ${c.lines.map((l) => CartView.lineHTML(l, false)).join('')}
        <div style="margin-top:1rem">${CartView.summary(c)}</div>
        <a href="/panier">Modifier le panier</a>
      </aside></div>`;

    const form = $('#co'), err = $('#co-err');
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.textContent = '';
      const email = user ? user.email : $('#email').value.trim();
      if (!user) { const ee = $('#email-err'); ee.textContent = ''; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { ee.textContent = 'Saisissez une adresse e-mail valide.'; $('#email').focus(); return; } }
      if (!$('#terms').checked) { err.textContent = 'Merci d’accepter les conditions générales de vente pour continuer.'; return; }
      const btn = $('#pay'); btn.disabled = true; const label = btn.textContent; btn.textContent = 'Redirection vers le paiement…';
      try {
        const r = await Shop.api('POST', '/api/checkout', { email, acceptTerms: true, items: Shop.cart.items() });
        location.href = r.url;
      } catch (ex) {
        err.textContent = ex.message; btn.disabled = false; btn.textContent = label;
      }
    });
  }
  init();
})();
