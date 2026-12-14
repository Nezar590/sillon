/* Aperçu statique : le vrai site utilise un serveur ; ici l'API est simulée dans le navigateur (localStorage).
   Comptes et commandes restent sur cet appareil. Projet de cours : aucun paiement, aucune donnée envoyée. */
(function () {
  window.ASSET_BASE = '';
  const ROUTES={"/":"index.html","/boutique":"boutique.html","/panier":"panier.html","/commande":"commande.html","/commande/succes":"succes.html","/commande/annulation":"annulation.html","/compte":"compte.html","/faq":"faq.html","/livraison-retours":"livraison-retours.html","/a-propos":"a-propos.html","/contact":"contact.html","/mentions-legales":"legal-mentions.html","/cgv":"legal-cgv.html","/confidentialite":"legal-privacy.html","/produit/module-3en1":"produit-module-3en1.html"};function map(href){const m=href.match(/^([^#?]*)([?#].*)?$/);const p=m[1].length>1?m[1].replace(/\/+$/,''):m[1];const r=m[2]||'';if(ROUTES[p])return ROUTES[p]+r;return href;}
  var SETTINGS = {"brandName":"SILLON","legalName":"Sillon (projet étudiant)","contact":{"email":"contact@sillon.example","phone":null},"social":{"instagram":null,"tiktok":null,"youtube":null},"shipping":{"flatFeeCents":490,"freeOverCents":5000,"delayText":"Expédié sous 48 h, livré en 3 à 5 jours ouvrés en France métropolitaine.","carrier":"Colissimo suivi","countries":["FR"]},"returns":{"windowDays":30,"conditionsText":"Retour gratuit sous 30 jours, produit non utilisé et dans son emballage d’origine.","refundText":"Remboursement sur le moyen de paiement d’origine sous 5 jours ouvrés après réception du colis."},"allowUnvalidatedModelsInTest":false,"launchNotice":"Projet de cours : site de démonstration, aucun paiement réel.","demoMode":true}, PRODUCTS = [{"id":"module-3en1","slug":"module-3en1","name":"Sillon One","tagline":"Une coque, un porte-cartes, une batterie. Un seul module magnétique.","shortDescription":"Une coque en aluminium strié et un module amovible qui réunit porte-cartes et batterie externe, fixé par aimants à l’arrière de votre iPhone.","description":["Sillon One se fixe à l’arrière de votre iPhone et se retire d’un geste. Le module regroupe dans un seul boîtier un porte-cartes et une batterie externe, avec une finition argent brossé et de larges rainures verticales.","Les rainures courent sur la coque comme sur le module : l’ensemble se lit comme un seul objet, pas comme une batterie à laquelle on aurait ajouté un porte-cartes.","Le matin, vous glissez vos cartes dans le module et vous le clipsez. Le soir, vous le branchez en USB-C. Entre les deux, vous n’avez plus rien d’autre à emporter."],"priceCents":4900,"priceProvisional":false,"currency":"EUR","colors":[{"id":"argent","label":"Argent métallisé","hex":"#c3c7cd"}],"features":["Fixation magnétique : le module se pose et se retire d'un geste","Porte-cartes intégré au module","Batterie externe intégrée au même module","Recharge par port USB-C","Indicateurs de batterie à LED","Rainures verticales larges, identiques sur la coque et le module","Design compact, logo discret"],"specs":[{"key":"capacity","label":"Capacité de la batterie","value":5000,"unit":"mAh"},{"key":"chargePower","label":"Puissance de recharge","value":15,"unit":"W"},{"key":"chargeTime","label":"Temps de recharge du module","value":"2,5","unit":"h"},{"key":"runtime","label":"Autonomie estimée","value":"Environ 1 charge complète d’un iPhone","unit":""},{"key":"dimensions","label":"Dimensions du module","value":"104 × 66 × 11","unit":"mm"},{"key":"weight","label":"Poids du module","value":128,"unit":"g"},{"key":"cardCapacity","label":"Porte-cartes","value":"3 cartes","unit":""},{"key":"materials","label":"Matériaux","value":"Aluminium anodisé argent","unit":""}],"box":["Coque pour le modèle d’iPhone choisi","Module magnétique batterie + porte-cartes","Câble USB-C","Notice de prise en main"],"compatibility":[{"id":"iphone-13","label":"iPhone 13","family":"iPhone 13","validated":false},{"id":"iphone-13-pro","label":"iPhone 13 Pro","family":"iPhone 13","validated":false},{"id":"iphone-13-pro-max","label":"iPhone 13 Pro Max","family":"iPhone 13","validated":false},{"id":"iphone-14","label":"iPhone 14","family":"iPhone 14","validated":false},{"id":"iphone-14-pro","label":"iPhone 14 Pro","family":"iPhone 14","validated":false},{"id":"iphone-14-pro-max","label":"iPhone 14 Pro Max","family":"iPhone 14","validated":false},{"id":"iphone-15","label":"iPhone 15","family":"iPhone 15","validated":true},{"id":"iphone-15-pro","label":"iPhone 15 Pro","family":"iPhone 15","validated":true},{"id":"iphone-15-pro-max","label":"iPhone 15 Pro Max","family":"iPhone 15","validated":true},{"id":"iphone-16","label":"iPhone 16","family":"iPhone 16","validated":true},{"id":"iphone-16-pro","label":"iPhone 16 Pro","family":"iPhone 16","validated":true},{"id":"iphone-16-pro-max","label":"iPhone 16 Pro Max","family":"iPhone 16","validated":true},{"id":"iphone-17","label":"iPhone 17","family":"iPhone 17","validated":true},{"id":"iphone-17-pro","label":"iPhone 17 Pro","family":"iPhone 17","validated":true},{"id":"iphone-17-pro-max","label":"iPhone 17 Pro Max","family":"iPhone 17","validated":true}],"views":["dos","trois-quarts","angle","profil","cartes","ports","detail","pack","ambiance"]}];
  var real = window.fetch.bind(window);
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function LS(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function SV(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function res(s, b) { return new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json' } }); }
  function err(s, c, m) { return res(s, { error: c, message: m }); }
  function body(o) { try { return JSON.parse((o && o.body) || '{}'); } catch (e) { return {}; } }
  function users() { return LS('demo.users', []); }
  function me() { var id = LS('demo.session', null); return id ? users().filter(function (u) { return u.id === id; })[0] || null : null; }
  function pub(u) { return { id: u.id, name: u.name, email: u.email, address: u.address || null }; }
  function rid() { return Math.random().toString(16).slice(2, 10).toUpperCase(); }
  function hash(t) {
    if (window.crypto && crypto.subtle) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    }
    return Promise.resolve(btoa(unescape(encodeURIComponent(t))));
  }
  function price(items) {
    if (!Array.isArray(items) || !items.length) return { error: 'Panier vide ou invalide.' };
    var lines = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i], p = PRODUCTS.filter(function (x) { return x.id === it.productId; })[0];
      if (!p) return { error: 'Produit introuvable.' };
      var c = p.colors.filter(function (x) { return x.id === it.color; })[0];
      var m = p.compatibility.filter(function (x) { return x.id === it.model; })[0];
      if (!c) return { error: 'Couleur invalide.' };
      if (!m) return { error: 'Veuillez choisir votre modèle d’iPhone.' };
      if (!m.validated && !SETTINGS.allowUnvalidatedModelsInTest) return { error: 'La compatibilité avec l’' + m.label + ' n’est pas encore validée.' };
      var q = Math.floor(Number(it.qty));
      if (!(q >= 1 && q <= 10)) return { error: 'Quantité invalide.' };
      lines.push({ productId: p.id, name: p.name, color: c.id, colorLabel: c.label, model: m.id, modelLabel: m.label, qty: q, unitCents: p.priceCents });
    }
    var sub = lines.reduce(function (n, l) { return n + l.unitCents * l.qty; }, 0), sh = SETTINGS.shipping || {};
    var ship = sh.flatFeeCents == null ? null : (sh.freeOverCents != null && sub >= sh.freeOverCents ? 0 : sh.flatFeeCents);
    return { lines: lines, subtotal: sub, shipping: ship, total: sub + (ship || 0) };
  }
  window.fetch = function (u, o) {
    var url = typeof u === 'string' ? u : (u && u.url) || '';
    if (url.indexOf('/api/') !== 0) return real(u, o);
    var method = ((o && o.method) || 'GET').toUpperCase(), parts = url.split('?'), path = parts[0], b = body(o), user = me();
    var R = function (r) { return Promise.resolve(r); };
    switch (method + ' ' + path) {
      case 'GET /api/settings': return R(res(200, Object.assign({}, SETTINGS, { paymentsConfigured: false, demoMode: true, testMode: false })));
      case 'GET /api/products': return R(res(200, { products: PRODUCTS }));
      case 'GET /api/me': return R(res(200, { user: user ? pub(user) : null }));
      case 'POST /api/auth/register': {
        var name = String(b.name || '').trim(), email = String(b.email || '').trim().toLowerCase(), pw = String(b.password || '');
        if (!name || !EMAIL.test(email)) return R(err(400, 'invalid', 'Nom ou e-mail invalide.'));
        if (pw.length < 10) return R(err(400, 'weak_password', 'Le mot de passe doit contenir au moins 10 caractères.'));
        if (users().some(function (x) { return x.email === email; })) return R(err(409, 'exists', 'Un compte existe déjà avec cet e-mail.'));
        return hash(pw).then(function (h) { var nu = { id: 'u' + rid(), name: name, email: email, pw: h, address: null }; var us = users(); us.push(nu); SV('demo.users', us); SV('demo.session', nu.id); return res(201, { user: pub(nu) }); });
      }
      case 'POST /api/auth/login': {
        var em = String(b.email || '').trim().toLowerCase(), found = users().filter(function (x) { return x.email === em; })[0];
        return hash(String(b.password || '')).then(function (h) { if (!found || found.pw !== h) return err(401, 'bad_credentials', 'E-mail ou mot de passe incorrect.'); SV('demo.session', found.id); return res(200, { user: pub(found) }); });
      }
      case 'POST /api/auth/logout': SV('demo.session', null); return R(res(200, { ok: true }));
      case 'PUT /api/me/address': {
        if (!user) return R(err(401, 'auth', 'Connexion requise.'));
        if (!b.name || !b.line1 || !b.postalCode || !b.city) return R(err(400, 'invalid', 'Adresse incomplète.'));
        var us2 = users(); us2.forEach(function (x) { if (x.id === user.id) { x.address = { name: b.name, line1: b.line1, line2: b.line2 || '', postalCode: b.postalCode, city: b.city, country: 'FR', phone: b.phone || '' }; user = x; } });
        SV('demo.users', us2); return R(res(200, { user: pub(user) }));
      }
      case 'GET /api/orders': {
        if (!user) return R(err(401, 'auth', 'Connexion requise.'));
        return R(res(200, { orders: LS('demo.orders', []).filter(function (x) { return x.userId === user.id; }).reverse() }));
      }
      case 'POST /api/checkout': {
        var em2 = user ? user.email : String(b.email || '').trim().toLowerCase();
        if (!EMAIL.test(em2)) return R(err(400, 'bad_email', 'Adresse e-mail invalide.'));
        if (b.acceptTerms !== true) return R(err(400, 'terms', 'Vous devez accepter les conditions générales de vente.'));
        var pr = price(b.items); if (pr.error) return R(err(400, 'bad_cart', pr.error));
        var order = { id: 'CMD-' + rid().slice(0, 8), userId: user ? user.id : null, email: em2, status: 'paid', createdAt: new Date().toISOString(), paidAt: new Date().toISOString(), lines: pr.lines, subtotal: pr.subtotal, shipping: pr.shipping, total: pr.total, tracking: null };
        var os = LS('demo.orders', []); os.push(order); SV('demo.orders', os);
        return R(res(200, { url: 'succes.html?session_id=demo_' + order.id }));
      }
      case 'GET /api/orders/verify': {
        var sid = (parts[1] || '').replace(/^.*session_id=/, '').split('&')[0];
        var f = LS('demo.orders', []).filter(function (x) { return 'demo_' + x.id === decodeURIComponent(sid); })[0];
        return R(f ? res(200, { order: f }) : err(404, 'not_found', 'Commande introuvable.'));
      }
      case 'POST /api/contact': {
        if (!String(b.name || '').trim() || !EMAIL.test(String(b.email || '')) || String(b.message || '').trim().length < 10) return R(err(400, 'invalid', 'Merci de renseigner votre nom, un e-mail valide et un message (10 caractères minimum).'));
        return R(res(200, { ok: true }));
      }
    }
    return R(err(503, 'preview', 'Indisponible dans l’aperçu de démonstration.'));
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href');
    if (h && h.charAt(0) === '/' && h.charAt(1) !== '/') { e.preventDefault(); location.href = map(h); }
  }, true);
})();
