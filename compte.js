/* Espace client : inscription, connexion, commandes, adresse de livraison. */
(function () {
  'use strict';
  const { $, $$, esc, fmt, api } = Shop;
  const root = $('#acc-root');
  const STATUS = { paid: 'Payée', pending_payment: 'En attente de paiement', expired: 'Expirée', shipped: 'Expédiée', delivered: 'Livrée' };

  const field = (id, label, type = 'text', extra = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" ${extra}></div>`;

  function authView(mode = 'login') {
    const reg = mode === 'register';
    root.innerHTML = `<div class="form-narrow">
      <div class="tabs" role="tablist"><button class="chip" role="tab" data-m="login" aria-pressed="${!reg}">Connexion</button><button class="chip" role="tab" data-m="register" aria-pressed="${reg}">Créer un compte</button></div>
      <form id="auth" novalidate>
        ${reg ? field('name', 'Nom complet', 'text', 'autocomplete="name" required') : ''}
        ${field('email', 'Adresse e-mail', 'email', 'autocomplete="email" required')}
        ${field('password', reg ? 'Mot de passe (10 caractères minimum)' : 'Mot de passe', 'password', `autocomplete="${reg ? 'new-password' : 'current-password'}" required ${reg ? 'minlength="10"' : ''}`)}
        <p class="err" id="auth-err" role="alert" style="color:var(--danger);min-height:1.2em"></p>
        <button class="btn" type="submit" style="width:100%">${reg ? 'Créer mon compte' : 'Me connecter'}</button>
      </form></div>`;
    $$('[data-m]').forEach((b) => b.addEventListener('click', () => authView(b.dataset.m)));
    $('#auth').addEventListener('submit', async (e) => {
      e.preventDefault(); const err = $('#auth-err'); err.textContent = '';
      const body = { email: $('#email').value, password: $('#password').value, ...(reg ? { name: $('#name').value } : {}) };
      try { await api('POST', reg ? '/api/auth/register' : '/api/auth/login', body); await dash(); }
      catch (ex) { err.textContent = ex.message; }
    });
  }

  async function dash() {
    const { user } = await api('GET', '/api/me');
    if (!user) return authView();
    const { orders } = await api('GET', '/api/orders');
    const a = user.address || {};
    root.innerHTML = `<div class="grid grid--2" style="align-items:start;gap:3rem">
      <section aria-labelledby="o-t"><h2 id="o-t" style="font-size:1.5rem">Mes commandes</h2>
        ${orders.length ? orders.map((o) => `<article class="order">
          <p style="display:flex;justify-content:space-between;gap:1rem;margin:0 0 .5rem"><strong>${esc(o.id)}</strong><span class="status ${o.status === 'paid' ? 'status--paid' : ''}">${esc(STATUS[o.status] || o.status)}</span></p>
          <p class="muted" style="margin:0 0 .5rem;font-size:.9rem">${new Date(o.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</p>
          <ul style="margin:0 0 .5rem;padding-left:1.1rem">${o.lines.map((l) => `<li>${l.qty} × ${esc(l.name)} — ${esc(l.modelLabel)}, ${esc(l.colorLabel)}</li>`).join('')}</ul>
          <p style="margin:0"><strong>Total : ${fmt(o.total)}</strong></p>
          <p class="muted" style="margin:.5rem 0 0;font-size:.9rem">${o.tracking ? 'Suivi : ' + esc(o.tracking) : 'Le suivi sera disponible dès l’expédition.'}</p></article>`).join('') : '<p class="muted">Aucune commande pour le moment. <a href="/boutique">Voir la boutique</a></p>'}
      </section>
      <section aria-labelledby="p-t"><h2 id="p-t" style="font-size:1.5rem">Mes informations</h2>
        <p class="muted">${esc(user.name)} · ${esc(user.email)}</p>
        <form id="addr" novalidate><h3 style="font-size:1.05rem">Adresse de livraison</h3>
          ${field('a-name', 'Nom du destinataire', 'text', `autocomplete="name" value="${esc(a.name || user.name)}"`)}
          ${field('a-line1', 'Adresse', 'text', `autocomplete="address-line1" value="${esc(a.line1 || '')}"`)}
          ${field('a-line2', 'Complément', 'text', `autocomplete="address-line2" value="${esc(a.line2 || '')}"`)}
          ${field('a-zip', 'Code postal', 'text', `autocomplete="postal-code" value="${esc(a.postalCode || '')}"`)}
          ${field('a-city', 'Ville', 'text', `autocomplete="address-level2" value="${esc(a.city || '')}"`)}
          ${field('a-phone', 'Téléphone (facultatif)', 'tel', `autocomplete="tel" value="${esc(a.phone || '')}"`)}
          <p id="a-msg" role="status" style="min-height:1.2em"></p>
          <div class="btn-row"><button class="btn" type="submit">Enregistrer</button><button class="btn btn--ghost" type="button" id="logout">Se déconnecter</button></div>
        </form></section></div>`;
    $('#addr').addEventListener('submit', async (e) => {
      e.preventDefault(); const m = $('#a-msg'); m.style.color = '';
      try {
        await api('PUT', '/api/me/address', { name: $('#a-name').value, line1: $('#a-line1').value, line2: $('#a-line2').value, postalCode: $('#a-zip').value, city: $('#a-city').value, phone: $('#a-phone').value, country: 'FR' });
        m.textContent = 'Adresse enregistrée.'; m.style.color = 'var(--ok)';
      } catch (ex) { m.textContent = ex.message; m.style.color = 'var(--danger)'; }
    });
    $('#logout').addEventListener('click', async () => { await api('POST', '/api/auth/logout'); authView(); });
  }
  dash().catch(() => authView());
})();
