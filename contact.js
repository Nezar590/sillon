(function () {
  'use strict';
  const { $, api } = Shop;
  $('#contact').addEventListener('submit', async (e) => {
    e.preventDefault();
    const st = $('#c-status'); st.style.color = ''; st.textContent = '';
    const body = { name: $('#c-name').value, email: $('#c-email').value, subject: $('#c-subject').value, message: $('#c-msg').value, website: $('#c-web').value };
    if (!body.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email) || body.message.trim().length < 10) {
      st.style.color = 'var(--danger)'; st.textContent = 'Merci de renseigner votre nom, un e-mail valide et un message (10 caractères minimum).'; return;
    }
    const btn = e.submitter || $('#contact button'); btn.disabled = true;
    try { await api('POST', '/api/contact', body); st.style.color = 'var(--ok)'; st.textContent = 'Message envoyé. Merci, nous revenons vers vous rapidement.'; e.target.reset(); }
    catch (ex) { st.style.color = 'var(--danger)'; st.textContent = ex.message; }
    finally { btn.disabled = false; }
  });
})();
