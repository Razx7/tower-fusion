'use strict';
/* =====================================================================
   ICÔNES, LOGO ET MATIÈRES DE L'INTERFACE
   - ico(nom)       : icône SVG en couleurs, contour d'encre (même trait que le jeu) ;
   - btnText()      : bouton « icône + texte » ;
   - logoSvg()      : le logo, lettres dessinées (identique sur tous les appareils) ;
   - poserMatieres(): bois, parchemin, velours et cadre sculpté, peints sur un canvas
                      puis donnés au CSS (--tx-bois, --tx-parchemin, --tx-velours, --tx-cadre).
   ===================================================================== */
const IC_K = '#2a1d3f';
const icP = (d, f, o) => '<path d="' + d + '" fill="' + (f || 'none') + '"' + (o || '') + '/>';
const icL = (d, col, w) => '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"/>';           // trait de couleur
const icB = (d, col, w) => icL(d, IC_K, w + 3.4) + icL(d, col, w);                                                   // trait cerclé d'encre
const icR = (d, f) => '<path d="' + d + '" fill="' + f + '" stroke="none"/>';                                        // reflet ou ombre, sans contour
const icC = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>';
const icEpee = (m) => '<g transform="' + m + '">' + icP('M14.2 3.500L16 1L17.8 3.500V19H14.200Z', '#e6eef8') + icR('M16 3V18.200H17V4Z', '#a9bdd6') + icP('M10.5 19H21.500V22H10.500Z', '#ffc93a') + icP('M14.6 22H17.400V27H14.600Z', '#a5622c') + icC(16, 28.6, 1.9, '#ffc93a') + '</g>';
const IC_COEUR = icP('M16 27.500C9 22 3.5 17.5 3.5 11.600C3.5 7.6 6.5 5 10 5C12.6 5 14.8 6.4 16 8.600C17.2 6.4 19.4 5 22 5C25.5 5 28.5 7.6 28.5 11.600C28.5 17.5 23 22 16 27.500Z', '#ff4f63') + icR('M16 26C22 21.5 27 17.3 27 12C27 10 26.2 8.5 25 7.500C25 15 20 20 13.5 24Z', '#d42a4a') + icR('M6.3 11.800C6.2 9.3 7.7 7.7 9.8 7.600C11 7.6 11 9 9.9 9.300C8.7 9.7 8.3 10.7 8.2 12C8.1 13.3 6.4 13.2 6.3 11.800Z', '#ffd0d6');
const IC = {
  or: icC(16, 16, 12.5, '#ffc93a') + '<circle cx="16" cy="16" r="8.6" fill="#ffdf72" stroke="#d98f16" stroke-width="1.6"/>' + icP('M11.5 19.500L10.8 12.800L13.8 15L16 11.500L18.2 15L21.2 12.800L20.5 19.500Z', '#e79a1b', ' stroke="#b8700c" stroke-width="1"') + icR('M6.6 13.500C7.4 9.7 10.2 7 14 6.300C11 8.3 9 10.6 8.2 14Z', '#fff6cf'),
  coeur: IC_COEUR,
  gemme: icP('M8.5 5H23.500L29.5 12.500L16 28L2.5 12.500Z', '#3fc3f2') + icR('M8.9 6.200L4.5 12H11Z', '#c9f8ff') + icR('M9.8 6H22.200L20.5 12H11.500Z', '#8ceaff') + icR('M23.1 6.200L27.5 12H21Z', '#54b4f0') + icR('M4.8 13.200H10.900L14.8 25Z', '#54d3f8') + icR('M11.8 13.200H20.200L16 26.200Z', '#2a9be6') + icR('M21.1 13.200H27.200L17.2 25Z', '#2469c8') + icR('M10.5 7.200H14L12.8 9.200H10Z', '#ffffff'),
  vague: icB('M8 4V29', '#b0703a', 2) + icP('M9 5C14 2.5 18 8 26.5 5V18C18 21 14 15.5 9 18Z', '#ff5a5f') + icR('M10 14.500C15 12.5 18.5 17.5 25.5 15.300V17.200C18 19.5 14.5 14.5 10 16.500Z', '#c92f45') + icR('M10.2 6.200C12 5.4 14 5.6 16 6.400L15.5 8C13.5 7.2 12 7.2 10.2 8Z', '#ffc2bd') + icC(8, 4, 2, '#ffc93a'),
  score: icP('M16 2.800L19.9 11.100L29 12.200L22.3 18.400L24.1 27.400L16 22.900L7.9 27.400L9.7 18.400L3 12.200L12.1 11.100Z', '#ffc93a') + icR('M16 5.600L18.8 12.400L26 13.300L16 21Z', '#ffe787') + icR('M9.5 25.200L10.9 18.800L16 21.500V21.600Z', '#e8951a'),
  auto: icB('M25.5 12A10.3 10.3 0 0 0 7.2 11', '#8bf08e', 3.4) + icB('M6.5 20A10.3 10.3 0 0 0 24.8 21', '#8bf08e', 3.4) + icP('M27.5 5.500V13.500H19.500Z', '#c8ffbf') + icP('M4.5 26.500V18.500H12.500Z', '#c8ffbf'),
  plein: ['M4.5 12V4.500H12', 'M20 4.500H27.500V12', 'M27.5 20V27.500H20', 'M12 27.500H4.500V20'].map((d) => icB(d, '#bfe4ff', 3)).join(''),
  son: icP('M3.5 12H9L16.5 5.500V26.500L9 20H3.500Z', '#ffd968') + icR('M5 17H9.500L15.2 22V24L9 18.700H5Z', '#e09a20') + icB('M20.5 11.500C22.5 14 22.5 18 20.5 20.5', '#fff', 2) + icB('M24 7.500C28.2 12 28.2 20 24 24.5', '#fff', 2),
  muet: icP('M3.5 12H9L16.5 5.500V26.500L9 20H3.500Z', '#a8a4b8') + icB('M21 12L28 20M28 12L21 20', '#ff7a7a', 2.4),
  pause: icP('M7 5H13.500V27H7Z', '#fff3cf') + icP('M18.5 5H25V27H18.500Z', '#fff3cf') + icR('M8 22H12.500V26H8ZM19.5 22H24V26H19.500Z', '#e8c77e'),
  lecture: icP('M8 4L27.5 16L8 28Z', '#fff3cf') + icR('M9.5 18L23.5 16.500L9.5 25.500Z', '#e8c77e'),
  passer: icP('M3.5 6L15 16L3.5 26Z', '#fff3cf') + icP('M15 6L26.5 16L15 26Z', '#fff3cf') + icB('M28.5 6.500V25.5', '#fff3cf', 1.5),
  epees: icEpee('rotate(42 16 16)') + icEpee('rotate(-42 16 16)'),
  retour: icP('M14 5L4 16L14 27V20H27.500V12H14Z', '#fff3cf') + icR('M7 17.500H26V18.700H13V23.500Z', '#e8c77e'),
  fermer: icB('M8 8L24 24M24 8L8 24', '#ffd9d2', 4),
  cible: icC(16, 16, 12, '#fff3e0') + icC(16, 16, 7.8, '#ff5a5f') + icC(16, 16, 3.2, '#ffe27a') + icB('M16 1.500V6M16 26V30.500M1.5 16H6M26 16H30.5', '#ffe27a', 1.4),
  sac: icB('M11 12V9A5 5 0 0 1 21 9V12', '#ffdf72', 2.2) + icP('M5.5 11H26.500L28.5 26.500A2.5 2.5 0 0 1 26 29H6A2.5 2.5 0 0 1 3.5 26.500Z', '#ff6a5c') + icR('M4.9 24.500H27.100L27.4 27.300H4.700Z', '#c93646') + icP('M12 18.500L13.8 15.500H18.200L20 18.500L16 23.500Z', '#8ceaff'),
  livre: icP('M16 8C12 4.5 7 4.5 3 6V25C7 23.5 12 23.5 16 27C20 23.5 25 23.5 29 25V6C25 4.5 20 4.5 16 8Z', '#8a4fd0') + icP('M16 7.500C12.5 4.8 8.5 4.6 5.5 5.400V21.500C8.5 20.7 12.5 21 16 24C19.5 21 23.5 20.7 26.5 21.500V5.400C23.5 4.6 19.5 4.8 16 7.500Z', '#fff1cf') + icL('M16 8V23.5', '#d8b27a', 1.6) + icL('M8.3 10C10.2 9.7 12 10.2 13.3 11M8.3 14C10.2 13.7 12 14.2 13.3 15', '#c79a5e', 1.5) + icP('M21.3 9L22.5 12L25 13L22.5 14.200L21.3 17L20 14.200L17.8 13L20 12Z', '#ffc93a', ' stroke-width="1.1"'),
  casque: icP('M17 7C18 3 23 1.5 27 4C25.5 5 26.5 7 24.5 8.500C22.5 10 19 9.5 17 7Z', '#ff5a5f') + icP('M5 17C5 10 10 6 16 6S27 10 27 17V25L21 28.500H11L5 25Z', '#c9d6e8') + icR('M16 7.200C22 7.2 25.8 11 25.8 17V24.200L20.8 27.300H17.500C21 21 21 13 16 7.200Z', '#93a7c4') + icP('M8.5 15.500H23.500V19.500H17.800V25H14.200V19.500H8.500Z', IC_K) + icR('M8 13C8.5 10.5 10.3 8.9 12.5 8.300L11.5 12.800Z', '#ffffff'),
  coupe: icB('M8.5 8H4.500C4.5 13 6.5 15.5 10.5 16M23.5 8H27.500C27.5 13 25.5 15.5 21.5 16', '#ffc93a', 2) + icP('M8 4H24V11C24 16.5 20.5 20 16 20S8 16.5 8 11Z', '#ffc93a') + icR('M18 5.200H22.800V11C22.8 15.5 20.5 18.3 17 18.800C18.8 15 18.5 9 18 5.200Z', '#e8951a') + icR('M10 6H12.200V12C12.2 14 12.8 15.5 13.5 16.500C11 15.2 10 13.3 10 11Z', '#fff3c0') + icP('M14 20H18V24H14Z', '#e8951a') + icP('M9.5 24H22.500V28.500H9.500Z', '#a5622c'),
  aide: icC(16, 16, 12.5, '#4fb4ff') + icR('M7 13C8 9 11 6.3 15 5.800C12 7.5 10 10 9 13.600Z', '#d6f0ff') + icL('M11.8 12.600C12 9.8 14 8.6 16.2 8.600C18.7 8.6 20.6 10.1 20.6 12.400C20.6 15.6 16.4 15.7 16.4 19', IC_K, 6) + icC(16.3, 23.3, 2.8, IC_K) + icL('M11.8 12.600C12 9.8 14 8.6 16.2 8.600C18.7 8.6 20.6 10.1 20.6 12.400C20.6 15.6 16.4 15.7 16.4 19', '#fff', 3) + '<circle cx="16.3" cy="23.3" r="1.7" fill="#fff" stroke="none"/>',
  parchemin: icP('M8 5H26V24H8Z', '#fff1cf') + icR('M9 20H25V23H9Z', '#ecd3a0') + icP('M4 24H22C22 28 20 28.5 19 28.500H7C5 28.5 4 27 4 24Z', '#e6c68e') + icP('M22 5H26C28 5 29 6.5 29 8.500V10H26V7.500C26 6 24.5 5 22 5Z', '#e6c68e') + icL('M12 10H22M12 14H22M12 18H18', '#a5783e', 1.9),
  cadeau: icP('M5 13H27V28H5Z', '#ff5f7a') + icR('M6 23H26V27H6Z', '#cf3560') + icP('M3 9H29V14H3Z', '#ff8c98') + icP('M13.5 9H18.500V28H13.500Z', '#ffdf72') + icP('M16 9C12 9 8 8 8.5 5C9 2 14 3.5 16 9C18 3.5 23 2 23.5 5C24 8 20 9 16 9Z', '#ffc93a'),
  etincelles: icP('M13 5L15.8 13.200L24 16L15.8 18.800L13 27L10.2 18.800L2 16L10.2 13.200Z', '#ffd84f') + icP('M24 2.500L25.4 6.600L29.5 8L25.4 9.400L24 13.500L22.6 9.400L18.5 8L22.6 6.600Z', '#8ceaff') + icP('M24.5 20L25.6 23L28.6 24L25.6 25L24.5 28L23.4 25L20.4 24L23.4 23Z', '#ff9ad0'),
  secousse: icP('M10 9H22V26H10Z', '#c9d6e8') + icP('M10 9V4.500H13V6.500H14.500V4.500H17.500V6.500H19V4.500H22V9Z', '#c9d6e8') + icP('M14 26V20A2 2 0 0 1 18 20V26Z', IC_K) + icR('M18.5 10H21V25H18.500Z', '#93a7c4') + icB('M5.5 10L3.5 14L5.5 18L3.5 22M26.5 10L28.5 14L26.5 18L28.5 22', '#ffd84f', 1.8),
  maison: icP('M6 15H26V28H6Z', '#fff1cf') + icP('M16 3L30 16H2Z', '#ff6a5c') + icR('M16 5L26.8 15H21Z', '#c93646') + icP('M13 28V21A3 3 0 0 1 19 21V28Z', '#a5622c'),
  rejouer: icB('M25.8 11.500A11 11 0 1 0 27 17.5', '#8ceaff', 3.6) + icP('M28.5 4V13.500H19Z', '#d6f8ff'),
  carte: icP('M3 7L11 4V25L3 28Z', '#8fdc6a') + icP('M11 4L21 7V28L11 25Z', '#ffe9a8') + icP('M21 7L29 4V25L21 28Z', '#6fc4f0') + icL('M13 19C15 15 17 21 19 14', '#e0523f', 2),
  fleche: icP('M16 3L28 15.500H21V28H11V15.500H4Z', '#7fe05a') + icR('M17 6L25 14.300H19.800V26.800H17Z', '#3fae3c') + icR('M15 7L9 13.500H12.300V20H14V11.500Z', '#e2ffd0'),
  tour: icP('M7 28L9.5 14H22.500L25 28Z', '#c9d6e8') + icP('M6 4H10.500V7H13.500V4H18.500V7H21.500V4H26V14.500H6Z', '#dfe8f4') + icR('M18 15.200H21.600L23.7 27H19Z', '#93a7c4') + icP('M13.5 28V22A2.5 2.5 0 0 1 18.5 22V28Z', IC_K) + icR('M7.2 11H24.800V13.300H7.200Z', '#ff6a5c'),
  baguette: icB('M5 27L18 14', '#a5622c', 3) + icP('M20.5 3L22.7 8.800L28.7 11L22.7 13.200L20.5 19L18.3 13.200L12.3 11L18.3 8.800Z', '#c79bff') + icR('M20.5 6L21.8 9.700L20.5 16Z', '#efe0ff') + icP('M27 21L27.9 23.600L30.5 24.500L27.9 25.400L27 28L26.1 25.400L23.5 24.500L26.1 23.600Z', '#ffd84f', ' stroke-width="1.3"'),
  coffre: icP('M3.5 15H28.500V27.500H3.500Z', '#b0703a') + icP('M3.5 15C3.5 8 7 5 11 5H21C25 5 28.5 8 28.5 15Z', '#c98548') + icR('M4.7 23H27.300V26.300H4.700Z', '#80481f') + icP('M7.5 5.800H11V27.500H7.500ZM21 5.800H24.500V27.500H21Z', '#ffc93a') + icP('M13 13H19V19.500H13Z', '#ffdf72') + icR('M15.2 15H16.800V18H15.200Z', IC_K),
  longuevue: '<g transform="rotate(-32 16 16)">' + icP('M2.5 13H10V19H2.500Z', '#a5622c') + icP('M10 11.500H19V20.500H10Z', '#ffc93a') + icP('M19 9.500H29V22.500H19Z', '#c98548') + icP('M26.5 8.500H30V23.500H26.500Z', '#ffdf72') + icR('M11 17.500H18V19.500H11ZM20 19H25.500V21.500H20Z', '#8a4d16') + '</g>',
  bourse: icP('M12 9C5 13 3 19 4.5 24C5.5 27.5 9 28.5 16 28.500S26.5 27.5 27.5 24C29 19 27 13 20 9Z', '#c98548') + icR('M19 10.500C25.5 14.5 27 19 26.2 23.500C25.5 26.5 22 27.2 18 27.300C22.5 22.5 22.5 16 19 10.500Z', '#93551f') + icP('M10 3.500L13 5.500L16 3L19 5.500L22 3.500L20.5 9H11.500Z', '#e0a868') + icB('M11 9.500H21', '#ff5a5f', 2) + icC(15.5, 19, 4.6, '#ffc93a') + icL('M15.5 16.800V21.2', '#b8700c', 1.8),
  balance: icB('M16 5V26M5 8.500H27', '#ffc93a', 2) + icP('M9.5 28.500V26H22.500V28.500Z', '#a5622c') + icL('M6 9L3 18M6 9L10 18M26 9L22 18M26 9L29 18', IC_K, 1.5) + icP('M1.5 18H11.500C11 21.5 9 22.5 6.5 22.500S2 21.5 1.5 18Z', '#8ceaff') + icP('M20.5 18H30.500C30 21.5 28 22.5 25.5 22.500S21 21.5 20.5 18Z', '#8ceaff'),
  cadenas: icB('M10 14V10A6 6 0 0 1 22 10V14', '#c9d6e8', 3) + icP('M5.5 14H26.500V28.500H5.500Z', '#ffc93a') + icR('M6.7 23.500H25.300V27.300H6.700Z', '#d98a17') + icR('M7.5 16H12V18H7.500Z', '#fff3c0') + icC(16, 19.8, 2.3, IC_K) + icR('M15 20H17V25H15Z', IC_K),
  valide: icC(16, 16, 12.5, '#5fd96a') + icB('M9.5 16.500L14 21L22.5 11.5', '#fff', 3),
  flamme: icP('M16 2C18 8 26 12 26 20C26 26 21.5 29.5 16 29.500S6 26 6 20C6 16 8.5 14 9.5 10.500C11 12 12 13.5 12 15.500C15 12.5 16.5 7 16 2Z', '#ff6a2c') + icR('M16.5 13C18 17 22 18.5 22 23C22 26.3 19.5 28 16 28S10 26.3 10 23C10 20.5 12 19.5 12.5 17.500C15 18.5 16.5 16 16.5 13Z', '#ffc93a') + icR('M16 20C17 22 18.7 22.5 18.7 24.800C18.7 26.7 17.5 27.5 16 27.500S13.3 26.7 13.3 24.800C13.3 23 15.5 22.5 16 20Z', '#fff3c0'),
  flocon: icB('M16 3V29M4.7 9.500L27.3 22.500M27.3 9.500L4.7 22.5', '#c9f2ff', 2.2) + icB('M12.5 5.500L16 8.500L19.5 5.500M12.5 26.500L16 23.500L19.5 26.5', '#8edcff', 1.5) + icC(16, 16, 3.6, '#ffffff'),
  crane: icP('M16 3C9 3 4.5 7.5 4.5 14C4.5 18 6.5 20.5 9.5 22V28.500H22.500V22C25.5 20.5 27.5 18 27.5 14C27.5 7.5 23 3 16 3Z', '#d9f0b8') + icR('M20 4.800C24 6.5 26.2 9.7 26.2 14C26.2 17.5 24.5 19.8 21.3 21.300V27.300H18.500C21 20 22 11 20 4.800Z', '#9cc46c') + icC(11, 14.5, 3.2, IC_K) + icC(21, 14.5, 3.2, IC_K) + icR('M16 17.500L17.8 21H14.200Z', IC_K) + icL('M13.5 24.500V28M18.5 24.500V28', IC_K, 1.6),
  eclair: icP('M18.5 2L6 18H14L11.5 30L26 12.500H17.500Z', '#ffd84f') + icR('M16.5 6L9 16.300H16L14.5 22L17.5 14H14Z', '#fff7cc'),
  couronne: icP('M4 25L2.5 9L10 15L16 5L22 15L29.5 9L28 25Z', '#ffc93a') + icR('M17 8.500L21.5 17L27.8 12.500L27 21H17Z', '#e8951a') + icP('M4 24H28V28.500H4Z', '#ffdf72') + icC(16, 5, 2.2, '#ff5a5f') + icC(2.8, 9, 1.9, '#8ceaff') + icC(29.2, 9, 1.9, '#8ceaff') + icP('M16 15L18.5 18L16 21L13.5 18Z', '#ff5a5f', ' stroke-width="1.3"'),
  quitter: icP('M4 4H19V28H4Z', '#a5622c') + icR('M5.2 5.200H9V26.800H5.200Z', '#d08a4c') + icC(15, 16.5, 1.7, '#ffc93a') + icP('M20 12.500H24V8L31 16L24 24V19.500H20Z', '#ffd9d2'),
};
function ico(nom, cls) {
  return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 32 32" aria-hidden="true" focusable="false" stroke="' + IC_K + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + (IC[nom] || IC.score) + '</svg>';
}
function btnText(el, nom, texte) { el.innerHTML = ico(nom) + '<span></span>'; el.lastElementChild.textContent = texte; }
const icUrl = (nom) => 'url("data:image/svg+xml,' + encodeURIComponent(ico(nom).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')) + '")';

/* ---------- Grand coffre du Bazar (le couvercle est un groupe à part : le CSS l'ouvre) ---------- */
function coffreSvg() {
  const fer = '#ffc93a', o = ' stroke="' + IC_K + '" stroke-width="4" stroke-linejoin="round"';
  const g = (d, f) => '<path d="' + d + '" fill="' + f + '"' + o + '/>', n = (d, f) => '<path d="' + d + '" fill="' + f + '"/>';
  return '<svg viewBox="0 0 200 170" aria-hidden="true"><ellipse cx="100" cy="158" rx="84" ry="10" fill="#0008"/>'
    + '<g class="cf-lueur">' + n('M30 84L4 10L70 60L78 -6L108 58L140 -4L138 62L198 14L172 84Z', '#ffe98a') + '</g>'
    + '<g class="cf-tresor">' + g('M26 88C40 62 58 72 66 62C78 46 96 60 104 52C118 42 132 62 142 62C160 62 170 74 176 88Z', '#ffc93a') + n('M44 80a8 8 0 1 0 1 0M80 70a9 9 0 1 0 1 0M122 68a9 9 0 1 0 1 0', '#fff0a0') + g('M96 60L104 48H120L128 60L112 78Z', '#5fdcff') + '</g>'
    + g('M20 84H180V152H20Z', '#a9642f') + n('M22 86H178V96H22Z', '#6d3b18') + n('M22 118H178V121H22ZM22 136H178V150H22Z', '#7d4620') + n('M24 100H176V104H24Z', '#d08a4c')
    + g('M36 84H56V152H36ZM144 84H164V152H144Z', fer) + n('M39 87H44V149H39ZM147 87H152V149H147Z', '#fff0a0')
    + '<g class="cf-lid">' + g('M20 86C20 40 40 24 62 24H138C160 24 180 40 180 86Z', '#c27a3e') + n('M30 62C34 40 46 31 62 30H138C150 31 160 36 166 48C154 40 146 40 136 40H64C48 40 38 46 30 62Z', '#e6a968') + n('M22 74H178V84H22Z', '#8a4d22') + g('M36 84C36 50 44 32 56 25H76C62 34 56 52 56 84ZM144 84C144 52 138 34 124 25H144C156 32 164 50 164 84Z', fer) + g('M84 70H116V104L100 112L84 104Z', '#ffdf72') + '<circle cx="100" cy="86" r="5.5" fill="' + IC_K + '"/>' + n('M97.5 86H102.500L104 100H96Z', IC_K) + '</g></svg>';
}

/* ---------- Logo : lettres taillées, une par une sur un arc ---------- */
const LG = {
  T: [58, 'M1 0H57V24H41V80H17V24H1Z'],
  O: [62, 'M17 0H45L62 17V63L45 80H17L0 63V17ZM25 23L23 26V54L25 57H37L39 54V26L37 23Z'],
  W: [90, 'M0 0H23L29 42L36 12H54L61 42L67 0H90L76 80H53L45 50L37 80H14Z'],
  E: [52, 'M0 0H50V21H24V30H44V49H24V59H52V80H0Z'],
  R: [62, 'M0 0H42L59 14V38L47 49L62 80H36L25 55H24V80H0ZM24 20V36H33L36 33V23L33 20Z'],
  F: [51, 'M0 0H51V22H24V33H46V53H24V80H0Z'],
  U: [62, 'M0 0H24V52L28 58H34L38 52V0H62V62L46 80H16L0 62Z'],
  S: [56, 'M15 0H54V21H27L24 24L27 28L44 30L56 42V64L42 80H2V59H29L32 56L29 52L12 50L0 38V15Z'],
  I: [24, 'M0 0H24V80H0Z'],
  N: [64, 'M0 0H23L40 34V0H64V80H41L24 46V80H0Z'],
};
function logoMot(mot, cy, k, face, cote, haut) {
  const esp = 9, larg = [...mot].reduce((n, l) => n + LG[l][0] + esp, -esp);
  let x = -larg / 2, a = '', b = '', f = '';
  [...mot].forEach((l) => {
    const m = x + LG[l][0] / 2, t = m / (larg / 2), rot = t * 6, dy = t * t * 13;
    const tr = 'transform="translate(' + m.toFixed(1) + ' ' + dy.toFixed(1) + ') rotate(' + rot.toFixed(1) + ') translate(' + (-LG[l][0] / 2) + ' -40)"', d = LG[l][1];
    a += '<path ' + tr + ' d="' + d + '"/>';
    b += '<path ' + tr + ' d="' + d + '" fill-rule="evenodd"/>';
    f += '<g ' + tr + '><path d="' + d + '" fill="url(#' + face + ')" fill-rule="evenodd"/><clipPath id="lc' + face + l + '"><path d="' + d + '" clip-rule="evenodd"/></clipPath><g clip-path="url(#lc' + face + l + ')"><path d="M-4 -4H96V30Q46 44 -4 34Z" fill="#fff" opacity=".34"/><path d="' + d + '" fill="none" stroke="' + haut + '" stroke-width="5" transform="translate(0 2.5)" opacity=".8"/></g></g>';
    if (l === 'O') f += '<g ' + tr + '>' + (face === 'lgO' ? '<circle cx="31" cy="40" r="13" fill="url(#lgB)" stroke="' + IC_K + '" stroke-width="4"/><circle cx="27" cy="35" r="3.6" fill="#fff"/>' : '') + '</g>';
    x += LG[l][0] + esp;
  });
  return '<g transform="translate(250 ' + cy + ') scale(' + k + ')" stroke-linejoin="round">'
    + '<g fill="' + IC_K + '" stroke="' + IC_K + '" stroke-width="19"><g transform="translate(0 13)">' + a + '</g>' + a + '</g>'
    + [12, 9, 6, 3].map((y) => '<g transform="translate(0 ' + y + ')" fill="' + cote + '" stroke="' + cote + '" stroke-width="3">' + b + '</g>').join('')
    + '<g fill="none" stroke="' + IC_K + '" stroke-width="5">' + b + '</g>' + f + '</g>';
}
function logoSvg() {
  const gr = (id, s) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + s.map((c, i) => '<stop offset="' + (i / (s.length - 1)).toFixed(2) + '" stop-color="' + c + '"/>').join('') + '</linearGradient>';
  const st = 'stroke="' + IC_K + '" stroke-width="5" stroke-linejoin="round"';
  return '<svg viewBox="0 0 500 262" role="img" aria-label="Tower Fusion"><defs>' + gr('lgT', ['#ffffff', '#cfe6ff', '#7fb4f0']) + gr('lgO', ['#fff6b0', '#ffc22e', '#ff7a1c'])
    + '<radialGradient id="lgB" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#7ff0ff"/><stop offset="1" stop-color="#8a4fff"/></radialGradient></defs>'
    // blason derrière les lettres : tour crénelée et épées croisées
    + '<g ' + st + '><g transform="translate(250 118)">' + [-1, 1].map((s) => '<g transform="rotate(' + s * 57 + ')"><path d="M-9 -205L0 -226L9 -205V-70H-9Z" fill="#e6eef8"/><path d="M0 -214V-72H7V-204Z" fill="#a9bdd6" stroke="none"/></g>').join('') + '</g>'
    + '<path d="M196 70V8H216V22H236V8H264V22H284V8H304V70Z" fill="#8fa3c4"/><path d="M270 26H301V68H270Z" fill="#62779c" stroke="none"/><path d="M250 8V-18" fill="none"/></g>'
    + logoMot('TOWER', 90, 1.08, 'lgT', '#3a66b8', '#ffffff') + logoMot('FUSION', 188, 1.18, 'lgO', '#b8420e', '#fff8d0') + '</svg>';
}

/* ---------- Matières peintes une seule fois au démarrage ---------- */
function txCanvas(w, h, dessin) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  dessin(cv.getContext('2d'), w, h);
  return 'url(' + cv.toDataURL('image/png') + ')';
}
function txHasard(g) { let s = g; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }   // toujours le même dessin
function txBois(c, w, h) {
  const R = txHasard(41), n = 3, ph = h / n;
  for (let i = 0; i < n; i++) {
    const y = i * ph;
    c.fillStyle = ['#7d4c28', '#74451f', '#865430'][i]; c.fillRect(0, y, w, ph);
    for (let k = 0; k < 15; k++) {   // veines : ondulations qui se raccordent d'un bord à l'autre
      const yy = y + 6 + R() * (ph - 12), a = 1 + R() * 3, p = R() * 6.283, m = 1 + Math.floor(R() * 2);
      c.strokeStyle = k % 3 ? 'rgba(58,28,8,.3)' : 'rgba(255,205,140,.18)'; c.lineWidth = 1 + R() * 2.2; c.beginPath();
      for (let x = -4; x <= w + 4; x += 8) c.lineTo(x, yy + Math.sin(x / w * 6.283 * m + p) * a);
      c.stroke();
    }
    const kx = w * (0.2 + 0.3 * i), ky = y + ph * 0.5;   // nœud
    for (let r = 9; r > 1; r -= 3) { c.strokeStyle = 'rgba(52,24,6,.45)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(kx, ky, r * 1.9, r * 0.8, 0, 0, 7); c.stroke(); }
    c.fillStyle = 'rgba(255,220,165,.2)'; c.fillRect(0, y + 3, w, 3);
    c.fillStyle = 'rgba(40,18,6,.35)'; c.fillRect(0, y + ph - 7, w, 5);
    c.fillStyle = '#3a1d0c'; c.fillRect(0, y + ph - 3, w, 3);
  }
}
function txParchemin(c, w, h) {
  const R = txHasard(97); c.fillStyle = '#f6e3b8'; c.fillRect(0, 0, w, h);
  const boucle = (x, y, r, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx + r > 0 && x + dx - r < w && y + dy + r > 0 && y + dy - r < h) f(x + dx, y + dy); };
  for (let i = 0; i < 26; i++) {
    const r = 24 + R() * 46, col = i % 2 ? '214,172,104' : '255,246,216';
    boucle(R() * w, R() * h, r, (x, y) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',.26)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); });
  }
  c.lineCap = 'round';
  for (let i = 0; i < 110; i++) {
    const l = 4 + R() * 12, a = R() * 6.283; c.strokeStyle = i % 3 ? 'rgba(150,100,45,.16)' : 'rgba(255,252,235,.5)'; c.lineWidth = 1 + R();
    boucle(R() * w, R() * h, 16, (x, y) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); });
  }
}
function txVelours(c, w, h) {   // tenture bleue, semis de couronnes et de losanges ton sur ton
  c.fillStyle = '#1b3a5c'; c.fillRect(0, 0, w, h);
  const motif = (x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(120,190,240,.085)';
    c.beginPath(); c.moveTo(-15, 9); c.lineTo(-17, -9); c.lineTo(-8, -1); c.lineTo(0, -14); c.lineTo(8, -1); c.lineTo(17, -9); c.lineTo(15, 9); c.closePath(); c.fill(); c.fillRect(-15, 12, 30, 4);
    c.restore();
  };
  for (const [x, y] of [[w / 4, h / 4], [w * 0.75, h * 0.75]]) motif(x, y, 1);
  c.fillStyle = 'rgba(120,190,240,.07)';
  for (const [x, y] of [[w * 0.75, h / 4], [w / 4, h * 0.75]]) { c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 6, y); c.lineTo(x, y + 8); c.lineTo(x - 6, y); c.closePath(); c.fill(); }
}
function txCadre(c, w) {   // cadre en 9 morceaux (coins de 44 px) : poutres de bois, filets d'or, équerres rivetées
  const e = 40, poutre = () => {
    c.fillStyle = IC_K; c.fillRect(0, 0, w, e + 4);
    const g = c.createLinearGradient(0, 4, 0, e); g.addColorStop(0, '#d2935a'); g.addColorStop(0.16, '#a8693a'); g.addColorStop(0.7, '#8a5129'); g.addColorStop(1, '#5e3216');
    c.fillStyle = g; c.fillRect(0, 5, w, e - 11);
    c.fillStyle = 'rgba(58,28,8,.35)'; for (const y of [13, 18, 24]) c.fillRect(0, y, w, 1.6);
    c.fillStyle = 'rgba(255,214,160,.35)'; c.fillRect(0, 10, w, 1.4);
    c.fillStyle = IC_K; c.fillRect(0, e - 7, w, 2); c.fillStyle = '#f5bd3c'; c.fillRect(0, e - 5, w, 4.5); c.fillStyle = '#fff0a8'; c.fillRect(0, e - 5, w, 1.5);
  };
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate(w / 2, w / 2); c.rotate(i * Math.PI / 2); c.translate(-w / 2, -w / 2);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w - e - 4, e + 4); c.lineTo(e + 4, e + 4); c.closePath(); c.clip(); poutre(); c.restore();
  }
  for (let i = 0; i < 4; i++) {   // équerres
    c.save(); c.translate(w / 2, w / 2); c.rotate(i * Math.PI / 2); c.translate(-w / 2, -w / 2); c.lineJoin = 'round';
    const forme = () => { c.beginPath(); c.moveTo(3, 12); c.lineTo(12, 3); c.lineTo(43, 3); c.lineTo(43, 20); c.lineTo(36, 33); c.lineTo(33, 36); c.lineTo(20, 43); c.lineTo(3, 43); c.closePath(); };
    const g = c.createLinearGradient(3, 3, 40, 40); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.35, '#ffcb3d'); g.addColorStop(1, '#c97a14');
    c.clearRect(0, 0, 7, 7); forme(); c.fillStyle = g; c.fill(); c.strokeStyle = IC_K; c.lineWidth = 4; c.stroke();
    c.save(); forme(); c.clip(); c.strokeStyle = 'rgba(255,250,215,.75)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(8, 43); c.lineTo(8, 14); c.lineTo(14, 8); c.lineTo(43, 8); c.stroke(); c.restore();
    c.beginPath(); c.arc(20, 20, 7, 0, 7); c.fillStyle = '#e8484f'; c.fill(); c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(17.5, 17.5, 2.2, 0, 7); c.fillStyle = '#ffd6d2'; c.fill();
    c.restore();
  }
}
function poserMatieres() {
  const st = document.documentElement.style;
  st.setProperty('--tx-bois', txCanvas(384, 192, txBois));
  st.setProperty('--tx-parchemin', txCanvas(256, 256, txParchemin));
  st.setProperty('--tx-velours', txCanvas(128, 128, txVelours));
  st.setProperty('--tx-cadre', txCanvas(136, 136, txCadre));
  for (const n of ['or', 'coeur', 'gemme', 'cadenas', 'valide', 'crane']) st.setProperty('--ic-' + n, icUrl(n));
  document.querySelectorAll('[data-ico]').forEach((el) => { el.insertAdjacentHTML('afterbegin', ico(el.dataset.ico)); });
  document.querySelector('.logo').innerHTML = logoSvg();
}
