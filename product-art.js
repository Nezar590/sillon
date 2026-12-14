/**
 * ProductArt — visuels du produit.
 *
 * 1) PHOTOS : les images de référence fournies (visuels de CONCEPT, découpés dans public/).
 *    Pour passer aux vraies photos : remplacez les fichiers .jpg en gardant les mêmes noms, ou modifiez la liste ci-dessous.
 * 2) parts.* : petit schéma vectoriel (SVG) du smartphone, de l'anneau magnétique et du module, utilisé uniquement
 *    pour l'animation « il se fixe / il se retire » (impossible à faire avec une photo unique).
 *
 * API :  ProductArt.svg(id)  ->  balise <img> du visuel  (nom conservé pour compatibilité)
 *        ProductArt.parts.phone() / .module() / .ring()  ->  SVG de l'animation magnétique
 *        ProductArt.VIEWS  ->  vues de la galerie { id, label }
 */
(function () {
  'use strict';
  // En aperçu statique, le script de simulation fixe window.ASSET_BASE = '' (chemins relatifs).
  const BASE = typeof window.ASSET_BASE === 'string' ? window.ASSET_BASE : '/';

  const PHOTOS = {
    'dos':          { label: 'Vue arrière',            w: 830,  h: 980, alt: 'Coque argentée striée avec le module batterie et porte-cartes fixé à l’arrière de l’iPhone' },
    'trois-quarts': { label: 'Trois quarts',           w: 710,  h: 980, alt: 'Vue de trois quarts de l’iPhone avec la coque et le module magnétique fixé' },
    'angle':        { label: 'Module fixé, de biais',  w: 620,  h: 980, alt: 'iPhone incliné montrant le module fixé, les indicateurs LED allumés et le port USB-C' },
    'profil':       { label: 'Vue latérale',           w: 400,  h: 746, alt: 'Profil de l’iPhone avec la coque et le module, montrant l’épaisseur de l’ensemble' },
    'cartes':       { label: 'Module et cartes',       w: 670,  h: 836, alt: 'Module détaché avec les cartes qui sortent du porte-cartes intégré' },
    'ports':        { label: 'LED et port USB-C',      w: 848,  h: 426, alt: 'Gros plan sur les indicateurs de batterie et le port USB-C du module' },
    'detail':       { label: 'Finition et rainures',   w: 560,  h: 400, alt: 'Gros plan sur les rainures verticales et le logo discret du module' },
    'pack':         { label: 'Contenu du pack',        w: 1360, h: 658, alt: 'Contenu du pack : la coque, le module batterie et porte-cartes, un câble USB-C' },
    'ambiance':     { label: 'En situation',           w: 1138, h: 480, alt: 'iPhone avec la coque et le module posé sur une table en marbre' }
  };
  const VIEWS = Object.keys(PHOTOS).map((id) => ({ id, label: PHOTOS[id].label }));

  function svg(id) {
    const p = PHOTOS[id];
    if (!p) return '';
    return `<img class="photo" src="${BASE}${id}.jpg" width="${p.w}" height="${p.h}" alt="${p.alt}" decoding="async">`;
  }

  /* ---------- Schéma vectoriel pour l'animation magnétique ---------- */
  let n = 0;
  function defs(id) {
    return `<defs>
      <linearGradient id="${id}m" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#9ea4ad"/><stop offset=".18" stop-color="#e9ebef"/><stop offset=".45" stop-color="#c3c7cd"/>
        <stop offset=".72" stop-color="#eef0f3"/><stop offset="1" stop-color="#9aa0a9"/>
      </linearGradient>
      <linearGradient id="${id}v" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/>
      </linearGradient>
      <filter id="${id}d" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="11" flood-color="#0b1730" flood-opacity=".3"/></filter>
    </defs>`;
  }
  // Rainures verticales larges (même motif sur la coque et le module).
  function ribs(id, key, x, w, count) {
    const per = w / count;
    return `<pattern id="${id}${key}" width="${per}" height="10" patternUnits="userSpaceOnUse" patternTransform="translate(${x + per / 2} 0)">
      <rect width="2.6" height="10" fill="#1a2030" fill-opacity=".3"/><rect x="2.6" width="1.6" height="10" fill="#fff" fill-opacity=".75"/></pattern>`;
  }
  function body(id, key, x, y, w, h, r) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${id}m)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${id}${key})"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${id}v)"/>
      <rect x="${x + 1.2}" y="${y + 1.2}" width="${w - 2.4}" height="${h - 2.4}" rx="${r - 1.2}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/>`;
  }
  // Smartphone + coque, vue de dos, avec la grande plaque photo rectangulaire.
  function caseBack(id, x = 90, y = 25, w = 220, h = 450) {
    const lens = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="17" fill="#0a0c10" stroke="#aeb3bb" stroke-width="3.5"/><circle cx="${cx}" cy="${cy}" r="9" fill="#14171d" stroke="#2c313b" stroke-width="2"/>`;
    return `${ribs(id, 'gc', x, w, 9)}${body(id, 'gc', x, y, w, h, 44)}
      <rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="100" rx="22" fill="url(#${id}m)" stroke="#6f757f" stroke-width="1.6"/>
      <rect x="${x + 19}" y="${y + 19}" width="${w - 38}" height="86" rx="16" fill="#d6d9de"/>
      ${lens(x + 56, y + 51)}${lens(x + 56, y + 87)}${lens(x + 98, y + 69)}
      <circle cx="${x + 152}" cy="${y + 47}" r="6" fill="#eef0f3" stroke="#9aa0a9"/><circle cx="${x + 152}" cy="${y + 88}" r="7" fill="#14171d"/>`;
  }
  // Module : cadre métallique, grandes nervures, logo discret en bas, LED et USB-C sur la tranche gauche.
  function module(id, x = 112, y = 200, w = 176, h = 250) {
    const cx = x + w / 2;
    const leds = [0, 1, 2, 3].map((i) => `<circle cx="${x + 6}" cy="${y + h - 98 + i * 11}" r="2.3" fill="${i < 3 ? '#cfe0ff' : '#7a8190'}"/>`).join('');
    return `<g filter="url(#${id}d)">${ribs(id, 'gm', x, w, 7)}
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#8d939d"/>
      ${body(id, 'gm', x + 6, y + 6, w - 12, h - 12, 17)}
      <g transform="translate(${cx} ${y + h - 38})" fill="none" stroke="#0b1730" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round">
        <rect x="-8" y="-9" width="16" height="18" rx="6"/><path d="M-3 -4v8M0 -4v8M3 -4v8"/></g>
      ${leds}
      <rect x="${x + 3.5}" y="${y + h - 50}" width="3.5" height="16" rx="1.7" fill="#14171d"/>
    </g>`;
  }
  function ring(cx = 200, cy = 325) {
    return `<g fill="none" stroke="#2f6bff" stroke-opacity=".6">
      <rect x="${cx - 96}" y="${cy - 133}" width="192" height="266" rx="26" stroke-width="1.6" stroke-dasharray="4 6"/>
      <circle cx="${cx}" cy="${cy}" r="64" stroke-width="1.2" stroke-dasharray="2 5"/></g>`;
  }
  const wrap = (id, inner, label) => `<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" focusable="false">${defs(id)}${inner}</svg>`;
  const parts = {
    phone: () => { const id = 'pa' + (++n) + '-'; return wrap(id, `<g filter="url(#${id}d)">${caseBack(id)}</g>`, 'Smartphone et coque'); },
    ring: () => { const id = 'pa' + (++n) + '-'; return wrap(id, ring(), 'Système magnétique'); },
    module: () => { const id = 'pa' + (++n) + '-'; return wrap(id, module(id), 'Module batterie et porte-cartes'); }
  };

  window.ProductArt = { svg, parts, VIEWS };
})();
