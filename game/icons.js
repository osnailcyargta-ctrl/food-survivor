// FOOD SURVIVOR - inline SVG icon library (cartoon style, thick ink strokes)
// Weapons are drawn as actual WEAPONS (swords, guns, launchers) - never plain food piles.
const C = {
  ink: '#2A2140', yellow: '#FFD93D', pink: '#FF5E8A', red: '#F43F5E', orange: '#FF9D3C',
  green: '#9BE24B', darkgreen: '#5CB643', cyan: '#4CD7E8', purple: '#A56BE8', cream: '#FFF7E8',
  brown: '#8A5A2B', white: '#FFFFFF', gold: '#FFC93C', grey: '#9C93B8', steel: '#6B6390', steelD: '#4A4468',
};
const S = `stroke="${C.ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const S2 = `stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;

const ICONS = {
  // ================= PRIMARY WEAPONS =================
  // FRIES SLICER — POTATO SWORD: blade is a bundle of 5 CHUNKY, clearly-separated fries with skin flecks
  fries: { vb: '0 0 64 64', body: `
    <defs><linearGradient id="frB" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFE37A"/><stop offset=".55" stop-color="#FFD93D"/><stop offset="1" stop-color="#EAB52E"/>
    </linearGradient></defs>
    <g transform="rotate(45 32 32)">
      <rect x="18.9" y="10.5" width="4.7" height="31.5" rx="2.3" fill="url(#frB)" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="24.8" y="6.5" width="4.7" height="35.5" rx="2.3" fill="url(#frB)" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="30.7" y="12" width="4.7" height="30" rx="2.3" fill="url(#frB)" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="36.6" y="8" width="4.7" height="34" rx="2.3" fill="url(#frB)" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="42.5" y="11.5" width="4.7" height="30.5" rx="2.3" fill="url(#frB)" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="27.1" cy="14.5" rx="1.5" ry="2" fill="#C98F1E" stroke="none"/>
      <ellipse cx="33" cy="19" rx="1.4" ry="1.8" fill="#C98F1E" stroke="none"/>
      <ellipse cx="38.9" cy="15" rx="1.5" ry="2" fill="#C98F1E" stroke="none"/>
      <ellipse cx="21.2" cy="22" rx="1.3" ry="1.8" fill="#C98F1E" stroke="none"/>
      <ellipse cx="44.8" cy="24" rx="1.3" ry="1.8" fill="#C98F1E" stroke="none"/>
      <rect x="17.6" y="41.4" width="30.9" height="4.6" rx="2.1" fill="#EAB52E" ${S}/>
      <rect x="15.6" y="45.2" width="34.9" height="7" rx="3.4" fill="#F43F5E" ${S}/>
      <path d="M20 48.7 H45" stroke="#c22744" stroke-width="2.2" fill="none"/>
      <path d="M46.5 52.2 q3.4 1.2 2.6 4.6 q-2.6 1.6 -4.4 -0.4 Z" fill="#F43F5E" ${S2}/>
      <rect x="27.4" y="51.4" width="11.2" height="9.4" rx="3.4" fill="#8A5A2B" ${S}/>
      <circle cx="30.6" cy="54.8" r="1.2" fill="#5E3D1B"/><circle cx="35.4" cy="57.6" r="1.2" fill="#5E3D1B"/><circle cx="31.6" cy="58.6" r="1" fill="#5E3D1B"/>
      <circle cx="33" cy="62.4" r="3.4" fill="#FFC93C" ${S}/>
    </g>` },
  // CHERRY NADE — a cherry-shaped GRENADE with pin and lever
  cherry: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="chG" cx=".35" cy=".28" r=".95">
      <stop offset="0" stop-color="#FF7D9C"/><stop offset=".5" stop-color="#F43F5E"/><stop offset="1" stop-color="#C22744"/>
    </radialGradient></defs>
    <circle cx="21" cy="14" r="6.2" fill="none" stroke="${C.ink}" stroke-width="5"/>
    <circle cx="21" cy="14" r="6.2" fill="none" stroke="#FFC93C" stroke-width="2.6"/>
    <path d="M26.5 16 L29.5 18.5" stroke="${C.ink}" stroke-width="2.6" fill="none"/>
    <path d="M38.5 16 Q47.5 18 46 28 Q45.4 31 42.5 30" fill="none" ${S}/>
    <rect x="25.5" y="13.5" width="13" height="9" rx="3" fill="#9C93B8" ${S}/>
    <rect x="28.5" y="10" width="7" height="4.5" rx="2" fill="#7F76A0" ${S2}/>
    <circle cx="32" cy="39.5" r="16.5" fill="url(#chG)" ${S}/>
    <ellipse cx="25.5" cy="32" rx="5.5" ry="3.6" fill="#FFB3C4" stroke="none" opacity=".85"/>
    <path d="M40 30.5 Q43 32 42 36" fill="none" stroke="#C22744" stroke-width="2.6"/>
    <circle cx="28" cy="36" r="1.8" fill="#2A2140"/><circle cx="36" cy="36" r="1.8" fill="#2A2140"/>
    <path d="M29 42 Q32 44.5 35 42" fill="none" stroke="${C.ink}" stroke-width="2.2"/>` },
  // MELON MINIGUN — watermelon drum + gatling barrels
  melon: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="mlG" cx=".35" cy=".3" r="1">
      <stop offset="0" stop-color="#7ED957"/><stop offset=".55" stop-color="#5CB643"/><stop offset="1" stop-color="#3C8F2F"/>
    </radialGradient></defs>
    <path d="M29 21 Q34 12 42 20" fill="none" ${S}/>
    <rect x="31.5" y="43" width="6.5" height="13" rx="2.6" fill="#2A2140" ${S}/>
    <rect x="38" y="25" width="17" height="3.6" rx="1.8" fill="#4A4A4A" ${S2}/>
    <rect x="38" y="30.6" width="19" height="3.6" rx="1.8" fill="#5A5A5A" ${S2}/>
    <rect x="38" y="36.2" width="17" height="3.6" rx="1.8" fill="#4A4A4A" ${S2}/>
    <rect x="53.5" y="23.5" width="4.5" height="18" rx="2.2" fill="#2A2140" ${S2}/>
    <rect x="28" y="22" width="12" height="20" rx="4.5" fill="#3FA33C" ${S}/>
    <circle cx="18" cy="32" r="13" fill="url(#mlG)" ${S}/>
    <path d="M11 23.5 Q8.5 32 11 40.5 M18 19 Q15.5 32 18 45 M25 23.5 Q27.5 32 25 40.5" fill="none" stroke="#2A7A24" stroke-width="2.8"/>
    <circle cx="18" cy="32" r="4.6" fill="#9BE24B" ${S2}/>
    <path d="M60.5 27 q3 -2 4.5 .5 q-2 3 -4.5 1 Z" fill="#2A2140"/>
    <path d="M60.5 34 q3 -2 4.5 .5 q-2 3 -4.5 1 Z" fill="#2A2140"/>` },
  // PIZZA CUTTER — a rolling pizza-saw: crusty wheel rim, cheese face, pepperoni studs, greasy handle
  pizzaCutter: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="pcW" cx=".38" cy=".32" r=".9">
      <stop offset="0" stop-color="#FFE9A3"/><stop offset=".6" stop-color="#FFC93C"/><stop offset="1" stop-color="#E8A33C"/>
    </radialGradient></defs>
    <g transform="rotate(18 32 32)">
      <circle cx="27" cy="38" r="16.5" fill="#E8A85C" ${S}/>
      <circle cx="27" cy="38" r="12.5" fill="url(#pcW)" ${S2}/>
      <circle cx="22.5" cy="33.5" r="2.6" fill="#F43F5E" ${S2}/>
      <circle cx="31.5" cy="36" r="2.2" fill="#F43F5E" ${S2}/>
      <circle cx="24.5" cy="43.5" r="2.3" fill="#F43F5E" ${S2}/>
      <path d="M14.5 38 Q27 44.5 39.5 38 M27 21.5 V25.5" stroke="#C22744" stroke-width="1.8" fill="none"/>
      <circle cx="27" cy="38" r="2.6" fill="${C.steel}" ${S2}/>
      <path d="M12.5 34.5 Q11 30 15 28 M41.5 34.5 Q43 30 39 28" fill="none" stroke="#C98A4B" stroke-width="2"/>
      <rect x="24.4" y="6.5" width="5.2" height="15" rx="2.6" fill="${C.steel}" ${S2}/>
      <rect x="22.6" y="0.8" width="8.8" height="9" rx="3.4" fill="#8A5A2B" ${S}/>
      <path d="M25 3.6 H29" stroke="#5E3D1B" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <path d="M52 18 L55.5 15 M54 24 L58 23 M14 12 L16.5 9.5" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M50 47 L53.5 45.5" stroke="#FF9D3C" stroke-width="2.6" stroke-linecap="round"/>` },
  // CLUBPOP — a giant swirl lollipop used as a CLUB: candy head, wrapped grip, tiny sparkles
  clubpop: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="cpS" cx=".38" cy=".3" r=".95">
      <stop offset="0" stop-color="#FFB9CC"/><stop offset=".55" stop-color="#FF5E8A"/><stop offset="1" stop-color="#E04873"/>
    </radialGradient></defs>
    <g transform="rotate(24 32 32)">
      <circle cx="26" cy="26" r="17.5" fill="url(#cpS)" ${S}/>
      <path d="M26 26 m0 -13 a13 13 0 1 1 -9.2 3.8 a10 10 0 1 0 6.8 -3 a7 7 0 1 1 -4.6 1.6" fill="none" stroke="#FFF7E8" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="26" cy="26" r="3" fill="#FFF7E8" ${S2}/>
      <path d="M15 12.5 Q17 10.5 19.5 9.5" stroke="#FFD7E3" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <rect x="23.4" y="42" width="5.2" height="12" rx="2.4" fill="${C.steel}" ${S2}/>
      <rect x="21.6" y="52.5" width="8.8" height="9.5" rx="3.6" fill="#8A5A2B" ${S}/>
      <path d="M23.8 55.5 H28.2 M24.4 58.6 H27.6" stroke="#FFF7E8" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M21 63 Q24 65.5 27.5 63.4" fill="none" stroke="#B9B3CC" stroke-width="2"/>
    </g>
    <path d="M50 16 L53 13.5 M53.5 22 L57 21" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M51 44 L54.5 42.5 M12 18 L14.5 15.5" stroke="#FF5E8A" stroke-width="2.6" stroke-linecap="round"/>` },
  // BANANA LAUNCHER — THE banana: whole banana body, peel SPLIT OPEN at the muzzle (3 flaps) showing the charge core
  banana: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="bnGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FFF7D6"/><stop offset=".45" stop-color="#FFD93D"/><stop offset="1" stop-color="rgba(255,157,60,0)"/>
    </radialGradient>
    <linearGradient id="bnB" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFC93C"/><stop offset=".5" stop-color="#FFE37A"/><stop offset="1" stop-color="#EAB52E"/>
    </linearGradient></defs>
    <circle cx="34" cy="14" r="13" fill="url(#bnGlow)"/>
    <circle cx="34" cy="14" r="5.5" fill="#FFF7D6" stroke="#EAB52E" stroke-width="2"/>
    <path d="M20 54 Q12 50 13.5 40 Q15 28 24 20 Q30 14.5 34 14 Q30 22 25.5 30 Q21 38 21.5 47 Q22 53 20 54 Z" fill="url(#bnB)" ${S}/>
    <path d="M44 54 Q52 50 50.5 40 Q49 28 40 20 Q36 15 34 14 Q38 22 42.5 30 Q47 38 46.5 47 Q46 53 44 54 Z" fill="url(#bnB)" ${S}/>
    <path d="M26 27 Q24 33 24.5 40 M38 27 Q40 33 39.5 40" fill="none" stroke="#EAB52E" stroke-width="2"/>
    <path d="M20 54 Q14.5 58.5 9 55.5 Q6.5 53.5 9.5 51.5 Q14 49 20 54 Z" fill="#FFE9A3" ${S}/>
    <path d="M44 54 Q49.5 58.5 55 55.5 Q57.5 53.5 54.5 51.5 Q50 49 44 54 Z" fill="#FFE9A3" ${S}/>
    <path d="M34 14 L37.5 8.5" stroke="#8A5A2B" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <path d="M27.5 22 L25.5 18 M40.5 22 L42.5 18" stroke="#FFC93C" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <path d="M49 25 L52.5 23 M51 31 L55 30.5 M17 25 L13.5 23 M13 31 L9 30.5" stroke="#FFD93D" stroke-width="2.4" stroke-linecap="round" fill="none"/>` },
  // FROSTY SKATER — a soft-serve ICE CREAM blaster
  frosty: { vb: '0 0 64 64', body: `
    <defs>
      <linearGradient id="fsC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2BB85"/><stop offset="1" stop-color="#C98A4B"/></linearGradient>
      <linearGradient id="fsS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D8F2FB"/></linearGradient>
    </defs>
    <path d="M49 6 V18 M43.5 9 L54.5 15 M54.5 9 L43.5 15" stroke="#4CD7E8" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="49" cy="12" r="2.2" fill="#4CD7E8"/>
    <path d="M22.5 34 L41.5 34 L32 59 Z" fill="url(#fsC)" ${S}/>
    <path d="M25 40.5 L35.5 44.5 M27.5 47.5 L34.5 41.5 M26 44 L32.5 49.5" stroke="#A3692F" stroke-width="2" fill="none"/>
    <rect x="20.5" y="30.5" width="23" height="5.6" rx="2.8" fill="#E8A85C" ${S}/>
    <ellipse cx="32" cy="24.5" rx="12.5" ry="6.8" fill="url(#fsS)" ${S}/>
    <ellipse cx="32" cy="16.5" rx="9" ry="5.6" fill="url(#fsS)" ${S}/>
    <ellipse cx="32" cy="9.8" rx="5.8" ry="4.4" fill="url(#fsS)" ${S}/>
    <path d="M37.4 7.5 Q42 5.5 41.5 9.5" fill="none" ${S2}/>
    <path d="M21.5 26 Q24.5 30 30 30.6" fill="none" stroke="#BFE4F2" stroke-width="2.8"/>
    <path d="M14 22 Q12 24 14 26 Q16 27 15.5 24.5 Q17 23 14 22 Z" fill="#BFE9F5" stroke="#4CD7E8" stroke-width="1.6"/>` },
  // POPCORN BLASTER — bucket-fed popcorn cannon
  popcorn: { vb: '0 0 64 64', body: `
    <g transform="rotate(-35 30 38)">
      <rect x="26" y="33.5" width="26" height="10" rx="4.5" fill="#6B6390" ${S}/>
      <rect x="47.5" y="31.8" width="5" height="13.4" rx="2.2" fill="#4A4468" ${S2}/>
    </g>
    <circle cx="14" cy="38.5" r="4.2" fill="#FFF7E8" ${S2}/>
    <circle cx="21.5" cy="37.8" r="4.8" fill="#FFF7E8" ${S2}/>
    <path d="M8 41 L28 41 L25 59.5 L11 59.5 Z" fill="#FFF7E8" ${S}/>
    <path d="M13.2 41 L15 59.5 M18 41 L18 59.5 M23 41 L21.2 59.5" stroke="#F43F5E" stroke-width="3.8" fill="none"/>
    <circle cx="50" cy="17.5" r="6" fill="#FFF7E8" ${S}/>
    <circle cx="57" cy="22" r="4.6" fill="#FFF7E8" ${S}/>
    <circle cx="45.5" cy="11.5" r="4.4" fill="#FFF7E8" ${S}/>
    <circle cx="51" cy="17" r="2" fill="#FFD93D" stroke="none"/>
    <circle cx="56.5" cy="21.5" r="1.6" fill="#FFD93D" stroke="none"/>
    <path d="M59 8 L61.5 5.5 M60 12.5 L63.5 11.5 M42 6 L44 3.5" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>` },
  // CHEESE CROSSBOW — crossbow with cheese limbs and loaded bolt
  cheese: { vb: '0 0 64 64', body: `
    <path d="M32 15 Q14 11 9 26" fill="none" stroke="${C.ink}" stroke-width="7.2"/>
    <path d="M32 15 Q14 11 9 26" fill="none" stroke="#FFC93C" stroke-width="3.8"/>
    <path d="M32 15 Q50 11 55 26" fill="none" stroke="${C.ink}" stroke-width="7.2"/>
    <path d="M32 15 Q50 11 55 26" fill="none" stroke="#FFC93C" stroke-width="3.8"/>
    <path d="M9 26 L32 22.5 L55 26" fill="none" stroke="#FFF7E8" stroke-width="2.2"/>
    <path d="M29.6 8.5 L32 2.8 L34.4 8.5 Z" fill="#4A4468" ${S2}/>
    <rect x="29.6" y="7" width="4.8" height="15" rx="1.8" fill="#FFE37A" ${S2}/>
    <rect x="28.5" y="21" width="7" height="27" rx="3.2" fill="#8A5A2B" ${S}/>
    <path d="M29.8 27 H34.2 M29.8 31 H34.2" stroke="#5E3D1B" stroke-width="1.8"/>
    <rect x="37" y="33" width="5.5" height="10.5" rx="2.6" fill="#2A2140" ${S2}/>
    <path d="M19.5 47 L45.5 52.5 L45.5 60.5 L19.5 60.5 Z" fill="#FFC93C" ${S}/>
    <circle cx="27.5" cy="55.5" r="2.5" fill="#E8952F" stroke="${C.ink}" stroke-width="1.8"/>
    <circle cx="37" cy="57" r="2" fill="#E8952F" stroke="${C.ink}" stroke-width="1.8"/>` },
  // CHILI FLAMETHROWER — pepper tank + nozzle + real flame
  chili: { vb: '0 0 64 64', body: `
    <path d="M50 22 Q63 15.5 62 26 Q61.8 31.5 56 29.8 Q63 39 51 35.8 Q45.5 34 46 27.5 Q46.3 22.5 50 22 Z" fill="#FF9D3C" ${S}/>
    <path d="M51.5 25.5 Q58.5 22.5 57 27.5 Q56.3 30.6 52.8 29.3 Q52 31.5 51 28.5 Z" fill="#FFD93D" stroke="none"/>
    <rect x="38" y="24" width="12.5" height="8.5" rx="3.4" fill="#6B6390" ${S}/>
    <rect x="48.5" y="22.6" width="4.5" height="11.3" rx="2.1" fill="#4A4468" ${S2}/>
    <path d="M8.5 40 Q6 32 16.5 30 L38 30 Q44.5 30 44.5 36 Q44.5 42.3 38 42.3 L14.5 42.3 Q8.8 42.3 8.5 40 Z" fill="#F43F5E" ${S}/>
    <path d="M12 35.5 Q13.5 33.8 17 33.8" stroke="#FF7D9C" stroke-width="3" fill="none"/>
    <path d="M9 37.5 Q4.5 35.5 5.5 30.5 Q9.5 28.5 11.5 31.5" fill="#5CB643" ${S2}/>
    <rect x="20" y="42" width="6" height="9.5" rx="2.6" fill="#2A2140" ${S2}/>
    <rect x="31" y="42" width="6" height="9.5" rx="2.6" fill="#2A2140" ${S2}/>
    <path d="M38.5 39 Q43 45 37.5 47" fill="none" stroke="#4A4468" stroke-width="3"/>` },

  // ================= SECONDARY WEAPONS =================
  drone: { vb: '0 0 64 64', body: `
    <ellipse cx="32" cy="8.5" rx="9.5" ry="2.8" fill="#4CD7E8" ${S2}/>
    <rect x="30.5" y="8.5" width="3" height="7.5" fill="#4A4468" ${S2}/>
    <ellipse cx="13.5" cy="21" rx="6.2" ry="2.2" fill="#9C93B8" ${S2}/>
    <ellipse cx="50.5" cy="21" rx="6.2" ry="2.2" fill="#9C93B8" ${S2}/>
    <path d="M17.5 22.5 L26 27 M46.5 22.5 L38 27" stroke="${C.ink}" stroke-width="2.4"/>
    <path d="M32 14 Q44 16 45 28.5 Q46 40.5 38 46.5 Q32 50.5 26 46.5 Q18 40.5 19 28.5 Q20 16 32 14 Z" fill="#FFF7E8" ${S}/>
    <path d="M25.5 20 Q23.5 30 25.5 42 M32 17 Q31 30 32 46 M38.5 20 Q40.5 30 38.5 42" stroke="#D9CFC0" stroke-width="2.2" fill="none"/>
    <circle cx="27.5" cy="33" r="2.6" fill="#2A2140"/><circle cx="36.5" cy="33" r="2.6" fill="#2A2140"/>
    <path d="M29 39.5 Q32 42 35 39.5" fill="none" ${S2}/>` },
  shield: { vb: '0 0 64 64', body: `
    <circle cx="32" cy="32" r="20" fill="#4CD7E8" ${S}/>
    <circle cx="32" cy="32" r="16.5" fill="#8CE6F2" opacity=".4"/>
    <rect x="25" y="23" width="14" height="20.5" rx="3.5" fill="#F43F5E" ${S}/>
    <ellipse cx="32" cy="23.5" rx="7" ry="2.6" fill="#9C93B8" ${S2}/>
    <rect x="29" y="18" width="6" height="4.2" rx="1.8" fill="#9C93B8" ${S2}/>
    <path d="M27.5 30.5 Q32 27.5 36.5 30.5 M27.5 35.5 Q32 32.5 36.5 35.5" stroke="#FFF7E8" stroke-width="2.4" fill="none"/>
    <path d="M17.5 25 Q15.5 32 19.5 39" stroke="#FFFFFF" stroke-width="3.4" fill="none"/>` },
  boomerang: { vb: '0 0 64 64', body: `
    <path d="M12 52 Q8 26 28 12 L38 22 Q24 32 26 46 Z" fill="#FFC93C" ${S}/>
    <path d="M28 12 L38 22" stroke="#FF9D3C" stroke-width="4" fill="none"/>
    <circle cx="19.5" cy="36" r="2.4" fill="#E8952F" stroke="${C.ink}" stroke-width="1.8"/>
    <circle cx="23.5" cy="27.5" r="2" fill="#E8952F" stroke="${C.ink}" stroke-width="1.8"/>` },
  turret: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="tuG" cx=".4" cy=".28" r="1">
      <stop offset="0" stop-color="#A5713C"/><stop offset="1" stop-color="#7C4F22"/>
    </radialGradient></defs>
    <g transform="rotate(-12 38 21)">
      <rect x="38" y="17.5" width="16" height="6.4" rx="2.8" fill="#6B6390" ${S2}/>
      <rect x="52" y="15.8" width="4.5" height="9.6" rx="2" fill="#4A4468" ${S2}/>
    </g>
    <ellipse cx="30" cy="50.5" rx="16" ry="5" fill="#3D2F1F" ${S2}/>
    <circle cx="30" cy="35.5" r="16" fill="url(#tuG)" ${S}/>
    <circle cx="23" cy="29" r="2.6" fill="#5A3A18"/><circle cx="36" cy="27" r="2.2" fill="#5A3A18"/><circle cx="34" cy="44" r="2.4" fill="#5A3A18"/>
    <circle cx="26" cy="38" r="2.6" fill="#2A2140"/><circle cx="34.5" cy="38" r="2.6" fill="#2A2140"/>
    <path d="M27.5 44 Q30.5 46 33.5 44" fill="none" ${S2}/>` },
  chiliBomb: { vb: '0 0 64 64', body: `
    <path d="M28.5 19.5 Q32 10 41.5 11" fill="none" stroke="${C.ink}" stroke-width="3"/>
    <path d="M45.5 8 L47.5 4.5 M45.5 8 L50.5 7 M45.5 8 L45 3.5 M45.5 8 L41 6" stroke="#FFC93C" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="45.5" cy="8" r="2.6" fill="#FFD93D" ${S2}/>
    <path d="M20 21 Q13.5 17.5 15.5 11.5 Q22 12.5 20 21 Z" fill="#5CB643" ${S2}/>
    <rect x="23.5" y="19" width="9.5" height="7.5" rx="2.8" fill="#4A4468" ${S}/>
    <defs><radialGradient id="cbG" cx=".35" cy=".3" r="1">
      <stop offset="0" stop-color="#FF7D9C"/><stop offset=".55" stop-color="#F43F5E"/><stop offset="1" stop-color="#C22744"/>
    </radialGradient></defs>
    <circle cx="28" cy="40.5" r="15.5" fill="url(#cbG)" ${S}/>
    <ellipse cx="22.5" cy="34.5" rx="5" ry="3.4" fill="#FFB3C4" stroke="none" opacity=".8"/>` },

  // ================= CHARACTERS =================
  eggChef: { vb: '0 0 64 64', body: `
    <ellipse cx="32" cy="38" rx="14.5" ry="17" fill="#FFF7E8" ${S}/>
    <circle cx="25" cy="12.5" r="7" fill="#FFFFFF" ${S}/>
    <circle cx="33" cy="9.5" r="8" fill="#FFFFFF" ${S}/>
    <circle cx="41" cy="13.5" r="6.5" fill="#FFFFFF" ${S}/>
    <rect x="21.5" y="16.5" width="21" height="6.5" rx="3.2" fill="#F4EDE0" ${S}/>
    <circle cx="27" cy="39" r="2.6" fill="#2A2140"/><circle cx="37" cy="39" r="2.6" fill="#2A2140"/>
    <path d="M28.5 45.5 Q32 48.5 35.5 45.5" fill="none" ${S2}/>
    <circle cx="21.5" cy="43.5" r="2.4" fill="#FFB3C4" stroke="none"/><circle cx="42.5" cy="43.5" r="2.4" fill="#FFB3C4" stroke="none"/>` },
  tofu: { vb: '0 0 64 64', body: `
    <path d="M17 19 Q17 7.5 32 7.5 Q47 7.5 47 19 Z" fill="#9C93B8" ${S}/>
    <rect x="25.5" y="7.5" width="13" height="4.5" rx="2.2" fill="#7F76A0" ${S2}/>
    <circle cx="21.5" cy="14.5" r="1.7" fill="#2A2140"/><circle cx="42.5" cy="14.5" r="1.7" fill="#2A2140"/>
    <rect x="17" y="19" width="30" height="30" rx="6" fill="#FFFBEF" ${S}/>
    <path d="M19.5 26 Q26 23.5 32 26 Q38 28.5 44.5 26" stroke="#E8DFCC" stroke-width="2" fill="none"/>
    <path d="M19.5 41 Q26 43.5 32 41 Q38 38.5 44.5 41" stroke="#E8DFCC" stroke-width="2" fill="none"/>
    <circle cx="26" cy="34" r="2.6" fill="#2A2140"/><circle cx="38" cy="34" r="2.6" fill="#2A2140"/>
    <path d="M29 41 Q32 43 35 41" fill="none" ${S2}/>` },
  sushiRoll: { vb: '0 0 64 64', body: `
    <path d="M48.5 30 L59 25.5 M48.5 33 L59 33.5" stroke="${C.ink}" stroke-width="6" fill="none"/>
    <path d="M48.5 30 L59 25.5 M48.5 33 L59 33.5" stroke="#F43F5E" stroke-width="3.6" fill="none"/>
    <circle cx="32" cy="25.5" r="5.4" fill="#FF9D3C" ${S2}/>
    <ellipse cx="32" cy="38" rx="16" ry="13.5" fill="#FFFBEF" ${S}/>
    <path d="M15.5 29.5 Q32 23.5 48.5 29.5 L48.5 36.5 Q32 30.5 15.5 36.5 Z" fill="#F43F5E" ${S}/>
    <circle cx="22" cy="41.5" r="1.5" fill="#E8DFCC"/><circle cx="40" cy="44" r="1.5" fill="#E8DFCC"/><circle cx="24" cy="47" r="1.5" fill="#E8DFCC"/>
    <circle cx="27" cy="42" r="2.4" fill="#2A2140"/><circle cx="37" cy="42" r="2.4" fill="#2A2140"/>
    <path d="M29.5 48 Q32 50 34.5 48" fill="none" ${S2}/>` },
  macaron: { vb: '0 0 64 64', body: `
    <path d="M54 11 L55.8 15.2 L60 17 L55.8 18.8 L54 23 L52.2 18.8 L48 17 L52.2 15.2 Z" fill="#FFD93D" ${S2}/>
    <path d="M15 41 L49 41 Q49 53.5 32 53.5 Q15 53.5 15 41 Z" fill="#E8659A" ${S}/>
    <rect x="16.5" y="34.5" width="31" height="7.5" rx="3.7" fill="#FFF3D6" ${S}/>
    <path d="M15 34.5 L49 34.5 Q51 15.5 32 13.5 Q13 15.5 15 34.5 Z" fill="#FF8DB3" ${S}/>
    <circle cx="26" cy="25" r="2.4" fill="#2A2140"/>
    <path d="M36 23 Q39.5 25 36 27.5" fill="none" ${S2}/>
    <path d="M28 30 Q32 33 36 30" fill="none" ${S2}/>
    <circle cx="20" cy="28.5" r="2.3" fill="#FFC2D4" stroke="none"/><circle cx="44" cy="28.5" r="2.3" fill="#FFC2D4" stroke="none"/>` },

  // ================= UI ICONS =================
  coin: `<circle cx="24" cy="24" r="16" fill="${C.gold}" ${S}/>
    <circle cx="24" cy="24" r="9" fill="none" stroke="${C.ink}" stroke-width="3"/>
    <path d="M20 20 Q24 14 28 20" fill="none" stroke="${C.ink}" stroke-width="3"/>`,
  gem: `<path d="M24 6 L38 20 L24 42 L10 20 Z" fill="${C.green}" ${S}/>
    <path d="M10 20 H38 M24 6 L18 20 L24 42 L30 20 Z" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`,
  heart: `<path d="M24 40 C6 26 8 10 20 10 C26 10 24 16 24 16 C24 16 22 10 28 10 C40 10 42 26 24 40 Z" fill="${C.pink}" ${S}/>`,
  skull: `<circle cx="24" cy="20" r="13" fill="${C.cream}" ${S}/>
    <rect x="17" y="30" width="14" height="8" rx="3" fill="${C.cream}" ${S}/>
    <circle cx="19" cy="20" r="3.5" fill="${C.ink}"/><circle cx="29" cy="20" r="3.5" fill="${C.ink}"/>`,
  star: `<path d="M24 5 L30 18 L44 20 L34 30 L36 44 L24 37 L12 44 L14 30 L4 20 L18 18 Z" fill="${C.gold}" ${S}/>`,
  bolt: `<path d="M27 4 L12 26 L21 26 L18 44 L36 20 L26 20 Z" fill="${C.yellow}" ${S}/>`,
  fist: `<rect x="10" y="16" width="28" height="22" rx="8" fill="${C.orange}" ${S}/>
    <path d="M10 26 H38 M19 16 V26 M28 16 V26" ${S} fill="none"/>`,
  shoe: `<path d="M8 34 L8 22 Q8 18 12 18 L22 18 Q30 18 34 24 L38 28 Q42 30 42 34 L42 36 L8 36 Z" fill="${C.orange}" ${S}/>`,
  apple: `<circle cx="24" cy="28" r="14" fill="${C.red}" ${S}/>
    <path d="M24 14 Q24 8 30 8" fill="none" ${S}/>
    <path d="M30 10 Q38 6 40 12 Q34 16 30 14 Z" fill="${C.green}" ${S}/>`,
  leaf: `<path d="M10 38 Q10 10 40 8 Q38 36 14 40 Z" fill="${C.green}" ${S}/>
    <path d="M14 36 Q24 24 36 12" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`,
  target: `<circle cx="24" cy="24" r="14" fill="#3a2b5e" ${S}/>
    <circle cx="24" cy="24" r="8.5" fill="none" stroke="#FFF7E8" stroke-width="3"/>
    <circle cx="24" cy="24" r="4.5" fill="${C.red}" ${S2}/>
    <path d="M24 6 V13 M24 35 V42 M6 24 H13 M35 24 H42" stroke="#FFD93D" stroke-width="3.5" stroke-linecap="round"/>`,
  clover: `<circle cx="16" cy="18" r="8" fill="${C.green}" ${S}/><circle cx="32" cy="18" r="8" fill="${C.green}" ${S}/><circle cx="24" cy="28" r="8" fill="${C.green}" ${S}/>
    <path d="M24 34 Q24 40 20 44" fill="none" ${S}/>`,
  arrow: `<path d="M8 24 H30 M22 14 L34 24 L22 34" fill="none" stroke="#FFD93D" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M8 24 H30 M22 14 L34 24 L22 34" fill="none" ${S2}/>
    <path d="M34 12 L44 24 L34 36" fill="none" stroke="#FFC93C" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M34 12 L44 24 L34 36" fill="none" stroke="${C.ink}" stroke-width="2.4"/>`,
  shieldSm: `<path d="M24 6 L38 12 V24 Q38 36 24 42 Q10 36 10 24 V12 Z" fill="${C.cyan}" ${S}/>
    <path d="M17 24 L22 30 L31 18" fill="none" stroke="${C.ink}" stroke-width="4"/>`,
  money: `<rect x="6" y="14" width="36" height="20" rx="4" fill="${C.darkgreen}" ${S}/>
    <circle cx="24" cy="24" r="6" fill="${C.gold}" ${S}/>`,
  magnet: `<path d="M14 8 V24 Q14 34 24 34 Q34 34 34 24 V8 H26 V24 Q26 27 24 27 Q22 27 22 24 V8 Z" fill="${C.red}" ${S}/>
    <rect x="14" y="8" width="12" height="6" fill="${C.cream}" ${S}/><rect x="26" y="8" width="8" height="6" fill="${C.cream}" ${S}/>`,
  drink: `<path d="M14 14 H34 L30 42 H18 Z" fill="${C.cyan}" ${S}/>
    <path d="M24 14 L30 4" fill="none" ${S}/>
    <path d="M18 22 H30" stroke="${C.cream}" stroke-width="4"/>`,
  burger: `<path d="M8 20 Q8 8 24 8 Q40 8 40 20 Z" fill="${C.gold}" ${S}/>
    <rect x="8" y="22" width="32" height="6" rx="3" fill="${C.green}" ${S}/>
    <rect x="6" y="30" width="36" height="10" rx="5" fill="${C.orange}" ${S}/>`,
  crown: `<path d="M8 36 L8 16 L17 24 L24 10 L31 24 L40 16 L40 36 Z" fill="${C.gold}" ${S}/>`,
  lock: `<rect x="12" y="22" width="24" height="18" rx="4" fill="${C.grey}" ${S}/>
    <path d="M17 22 V16 Q17 8 24 8 Q31 8 31 16 V22" fill="none" ${S}/>
    <circle cx="24" cy="30" r="3" fill="${C.ink}"/>`,
  cart: `<path d="M6 10 H12 L18 30 H38 L42 16 H14" fill="none" ${S}/>
    <circle cx="20" cy="38" r="4" fill="${C.ink}"/><circle cx="36" cy="38" r="4" fill="${C.ink}"/>`,
  refresh: `<path d="M38 24 Q38 10 24 10 Q12 10 10 20" fill="none" ${S}/>
    <path d="M38 24 L44 18 M38 24 L32 19" fill="none" ${S}/>
    <path d="M10 24 Q10 38 24 38 Q36 38 38 28" fill="none" ${S}/>
    <path d="M10 24 L4 30 M10 24 L16 29" fill="none" ${S}/>`,
  pause: `<rect x="12" y="10" width="8" height="28" rx="3" fill="${C.ink}"/><rect x="28" y="10" width="8" height="28" rx="3" fill="${C.ink}"/>`,
  play: `<path d="M14 8 L40 24 L14 40 Z" fill="${C.green}" ${S}/>`,
  sound: `<path d="M8 20 H16 L26 10 V38 L16 28 H8 Z" fill="${C.cream}" ${S}/>
    <path d="M32 18 Q38 24 32 30" fill="none" ${S}/>`,
  gear: `<circle cx="24" cy="24" r="8.5" fill="none" ${S}/>
    <g fill="${C.cream}" ${S}>
      <rect x="20.8" y="4.5" width="6.4" height="9" rx="2.2"/>
      <rect x="20.8" y="34.5" width="6.4" height="9" rx="2.2"/>
      <rect x="4.5" y="20.8" width="9" height="6.4" rx="2.2"/>
      <rect x="34.5" y="20.8" width="9" height="6.4" rx="2.2"/>
      <rect x="20.8" y="4.5" width="6.4" height="9" rx="2.2" transform="rotate(45 24 24)"/>
      <rect x="20.8" y="34.5" width="6.4" height="9" rx="2.2" transform="rotate(45 24 24)"/>
      <rect x="4.5" y="20.8" width="9" height="6.4" rx="2.2" transform="rotate(45 24 24)"/>
      <rect x="34.5" y="20.8" width="9" height="6.4" rx="2.2" transform="rotate(45 24 24)"/>
    </g>`,
  wave: `<path d="M14 42 V8" ${S} fill="none"/>
    <path d="M14 10 L40 16 L14 24 Z" fill="${C.red}" ${S}/>`,
  ghost: `<path d="M10 42 V22 Q10 8 24 8 Q38 8 38 22 V42 L32 36 L26 42 L24 37 L18 42 L14 37 Z" fill="${C.cream}" ${S}/>
    <circle cx="19" cy="22" r="3" fill="${C.ink}"/><circle cx="29" cy="22" r="3" fill="${C.ink}"/>`,
  capsule: `<circle cx="24" cy="24" r="17" fill="${C.cream}" ${S}/>
    <path d="M24 7 A17 17 0 0 1 24 41 Z" fill="${C.pink}" ${S}/>
    <path d="M24 7 A17 17 0 0 0 24 41" fill="none" stroke="${C.ink}" stroke-width="3"/>`,
  dice: `<rect x="10" y="10" width="28" height="28" rx="7" fill="${C.cream}" ${S}/>
    <circle cx="18" cy="18" r="3" fill="${C.ink}"/><circle cx="30" cy="30" r="3" fill="${C.ink}"/><circle cx="30" cy="18" r="3" fill="${C.ink}"/><circle cx="18" cy="30" r="3" fill="${C.ink}"/>`,
  fire: `<path d="M24 6 Q34 16 34 26 A10 10 0 1 1 14 26 Q14 16 24 6 Z" fill="${C.orange}" ${S}/>
    <path d="M24 22 Q29 28 29 32 A5 5 0 1 1 19 32 Q19 28 24 22 Z" fill="${C.yellow}" stroke="none"/>`,
  sword: `<path d="M10 38 L34 10 L40 16 L16 44 Z" fill="${C.cream}" ${S}/>
    <path d="M8 32 L16 40" ${S} fill="none"/>
    <path d="M34 10 L40 16" stroke="${C.cyan}" stroke-width="5" fill="none"/>`,
  bag: `<path d="M12 18 H36 L40 40 H8 Z" fill="${C.orange}" ${S}/>
    <path d="M18 18 Q18 8 24 8 Q30 8 30 18" fill="none" ${S}/>`,
  eye: `<path d="M6 24 Q24 6 42 24 Q24 42 6 24 Z" fill="${C.cream}" ${S}/>
    <circle cx="24" cy="24" r="7" fill="${C.purple}" ${S}/><circle cx="24" cy="24" r="3" fill="${C.ink}"/>`,
  book: `<path d="M8 10 Q8 7 11 7 L38 7 Q41 7 41 10 L41 40 Q41 42 39 42 L12 42 Q8 42 8 38 Z" fill="${C.cream}" ${S}/>
    <path d="M12 7 L12 42" fill="none" stroke="${C.ink}" stroke-width="2.5"/>
    <path d="M17 15 H35 M17 21 H35 M17 27 H31" fill="none" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round"/>
    <path d="M8 10 Q8 7 11 7 L38 7 Q41 7 41 10" fill="none" stroke="${C.ink}" stroke-width="0"/>`,
  hammer: `<rect x="8" y="26" width="10" height="16" rx="3" fill="${C.brown}" ${S} transform="rotate(-40 13 34)"/>
    <rect x="26" y="6" width="16" height="12" rx="3" fill="${C.steel}" ${S}/>
    <rect x="20" y="14" width="8" height="8" rx="2" fill="${C.steelD}" ${S} transform="rotate(-40 24 18)"/>`,
  // UPGRADE — golden badge with a chunky chevron-up arrow + sparkle (replaces the old hammer)
  upgrade: `<defs><linearGradient id="upG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE37A"/><stop offset="1" stop-color="#E8952F"/>
    </linearGradient></defs>
    <circle cx="24" cy="24" r="16.5" fill="url(#upG)" ${S}/>
    <circle cx="24" cy="24" r="12.5" fill="none" stroke="${C.ink}" stroke-width="1.8" opacity=".45"/>
    <path d="M24 10.5 L33.5 20.5 L27.5 20.5 L27.5 27 L20.5 27 L20.5 20.5 L14.5 20.5 Z" fill="#FFF7E8" ${S2}/>
    <path d="M24 30.5 L31 37 L26.5 37 L24 34.5 L21.5 37 L17 37 Z" fill="#C22744" ${S2}/>
    <path d="M34.5 8.5 L35.8 11.2 L38.5 12.5 L35.8 13.8 L34.5 16.5 L33.2 13.8 L30.5 12.5 L33.2 11.2 Z" fill="#FFD93D" ${S2}/>
    <path d="M9.5 30.5 L10.4 32.3 L12.2 33.2 L10.4 34.1 L9.5 35.9 L8.6 34.1 L6.8 33.2 L8.6 32.3 Z" fill="#FFF7E8" stroke="${C.ink}" stroke-width="1.4"/>`,

  // ================= EVOLVED / RIPE WEAPON ICONS =================
  // FRIESCALIBUR — Excalibur forged from golden fries: radiant blade, ornate guard, gem pommel
  friesEvo: { vb: '0 0 64 64', body: `
    <defs><linearGradient id="feB" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FFD93D"/><stop offset="1" stop-color="#EAB52E"/>
    </linearGradient>
    <radialGradient id="feHalo" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,240,170,.9)"/><stop offset="1" stop-color="rgba(255,217,61,0)"/>
    </radialGradient></defs>
    <circle cx="30" cy="27" r="21" fill="url(#feHalo)"/>
    <g transform="rotate(45 32 32)">
      <path d="M30.9 4.5 L33.1 4.5 L34.4 9 L34.4 36 L29.6 36 L29.6 9 Z" fill="url(#feB)" ${S2}/>
      <path d="M31.6 7 V33 M33.3 9 V33" stroke="#C98A1E" stroke-width="1.2"/>
      <path d="M29.6 14 L24.5 20 M34.4 17 L39 23" stroke="#EAB52E" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M32 4.5 L30 1.8 L34 1.8 Z" fill="#EAB52E" ${S2}/>
      <path d="M20.5 36 Q25 32.5 32 36 Q39 32.5 43.5 36 L43.5 41.5 Q32 46.5 20.5 41.5 Z" fill="#FFC93C" ${S}/>
      <circle cx="32" cy="39.3" r="3.4" fill="#F43F5E" ${S2}/>
      <circle cx="31" cy="38.3" r="1" fill="#FFB3C4" stroke="none"/>
      <rect x="26" y="42.5" width="12" height="5" rx="2" fill="#EAB52E" ${S2}/>
      <rect x="28.2" y="47.5" width="7.6" height="9.5" rx="3.2" fill="#8A5A2B" ${S}/>
      <path d="M30 49.5 Q32 51.5 34 49.5 M30 53 Q32 55 34 53" stroke="#5E3D1B" stroke-width="1.6" fill="none"/>
      <circle cx="32" cy="59.5" r="3.6" fill="#9BE24B" ${S}/>
      <circle cx="31" cy="58.5" r="1.1" fill="#E9FFD0" stroke="none"/>
      <path d="M12 24 L16 22.5 M11 31 L15.4 30.5 M49 27 L53 25 M49.5 33 L53.5 33" stroke="#FFE37A" stroke-width="2.6" stroke-linecap="round"/>
    </g>` },
  // ELDERNADE — ancient elder-cherry bomb: dark fruit, glowing elder runes, wood pin, magic swirl
  cherryEvo: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="ceG" cx=".35" cy=".28" r=".95">
      <stop offset="0" stop-color="#A56BE8"/><stop offset=".55" stop-color="#7B3FC4"/><stop offset="1" stop-color="#4A2380"/>
    </radialGradient>
    <radialGradient id="ceAura" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(155,226,75,.5)"/><stop offset="1" stop-color="rgba(155,226,75,0)"/>
    </radialGradient></defs>
    <circle cx="33" cy="40" r="21" fill="url(#ceAura)"/>
    <path d="M39.5 15 Q48 17.5 46.5 27" fill="none" ${S}/>
    <circle cx="20.5" cy="13.5" r="6" fill="none" stroke="${C.ink}" stroke-width="5"/>
    <circle cx="20.5" cy="13.5" r="6" fill="none" stroke="#9BE24B" stroke-width="2.4"/>
    <path d="M26 15.5 L29 18" stroke="${C.ink}" stroke-width="2.6" fill="none"/>
    <path d="M25 13 Q27.5 8 33 9 Q38.5 10 37.5 15.5" fill="none" stroke="#5E3D1B" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="24.5" y="14" width="13.5" height="8.8" rx="3" fill="#5E3D1B" ${S}/>
    <path d="M28.5 15.5 H34 M28.5 18.5 H34" stroke="#8A6534" stroke-width="1.4"/>
    <path d="M37 19.5 L40 17 M40.5 22 L44 21" stroke="#9BE24B" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="31" cy="40.5" r="16" fill="url(#ceG)" ${S}/>
    <path d="M20 36 Q24 31 30 33.5" stroke="#C9A0F5" stroke-width="2.6" fill="none" opacity=".8"/>
    <path d="M36 26 L38 30 L42 30.5 L39 33 L40 37 L36 35 L32.5 37.5 L33.5 33.5 L30.5 31 L34.5 30.5 Z" fill="#9BE24B" ${S2}/>
    <path d="M22.5 44 Q25 47.5 28.5 45.5 M35 47.5 Q37.5 50 40.5 47.5" stroke="#9BE24B" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="25" cy="36" r="1.7" fill="#C9F58F"/><circle cx="37" cy="35" r="1.7" fill="#C9F58F"/>
    <path d="M27 42 Q31 44.5 35 42" fill="none" stroke="#C9A0F5" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="20" cy="45" rx="1.6" ry="2.4" fill="#5CB643" stroke="none" transform="rotate(-35 20 45)"/>
    <ellipse cx="44.5" cy="47" rx="1.6" ry="2.4" fill="#5CB643" stroke="none" transform="rotate(30 44.5 47)"/>` },
  // MELON GATLING — the minigun upgraded: TRIPLE barrel cluster, watermelon drum mag, seed-ammo belt
  melonEvo: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="mgG" cx=".35" cy=".3" r="1">
      <stop offset="0" stop-color="#8FE05C"/><stop offset=".55" stop-color="#5CB643"/><stop offset="1" stop-color="#3C8F2F"/>
    </radialGradient>
    <radialGradient id="mgCore" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FFD0E0"/><stop offset=".5" stop-color="#FF7BA9"/><stop offset="1" stop-color="rgba(255,123,169,0)"/>
    </radialGradient></defs>
    <circle cx="56" cy="26" r="8" fill="url(#mgCore)"/>
    <path d="M38 22 V34 M43 20 V36 M48 22 V34" stroke="#3D4358" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M38 22 V34 M43 20 V36 M48 22 V34" stroke="#6B7390" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="33" y="17" width="4.6" height="22" rx="2.2" fill="#4A4468" ${S2}/>
    <path d="M12 40 Q26 46 40 40 L40 34 Q26 39 12 34 Z" fill="#4A4468" ${S}/>
    <circle cx="20" cy="37" r="11" fill="url(#mgG)" ${S}/>
    <path d="M14 29.5 Q11.5 37 14 44.5 M20 26 Q17.5 37 20 48 M26 29.5 Q28.5 37 26 44.5" fill="none" stroke="#2A7A24" stroke-width="2.6"/>
    <circle cx="20" cy="37" r="4.2" fill="#FF7BA9" ${S2}/>
    <circle cx="20" cy="37" r="1.8" fill="#4A2340" stroke="none"/>
    <path d="M14.8 44 Q22 47.5 30 45.5" stroke="#2A2140" stroke-width="1.8" fill="none" opacity=".5"/>
    <path d="M31 34.5 L38 30.5" stroke="#2A2140" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="7" y="43.5" width="12.5" height="9" rx="3.4" fill="#3FA33C" ${S}/>
    <path d="M8 47.5 H18" stroke="#2A7A24" stroke-width="2"/>
    <path d="M31 51 L27 57 M34 52 L33 59" stroke="#2A2140" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M56 12 L58.5 9.5 M57 17 L61 16.5 M44 9 L46.5 6.5" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M33 55 Q36 58 39.5 56.5" stroke="#FF7BA9" stroke-width="2.4" stroke-linecap="round" fill="none"/>` },
  // BANANA BAZOOKA — the launcher upgraded: huge banana TUBE, shoulder stock, scope, peel exhaust flames
  bananaEvo: { vb: '0 0 64 64', body: `
    <defs><linearGradient id="bbT" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#D99022"/><stop offset=".5" stop-color="#FFC93C"/><stop offset="1" stop-color="#FFE37A"/>
    </linearGradient>
    <radialGradient id="bbGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FFF7D6"/><stop offset=".45" stop-color="#FF9D3C"/><stop offset="1" stop-color="rgba(244,63,94,0)"/>
    </radialGradient></defs>
    <circle cx="54" cy="22" r="9.5" fill="url(#bbGlow)"/>
    <g transform="rotate(-30 32 34)">
      <rect x="6" y="28.5" width="46" height="13" rx="6.5" fill="url(#bbT)" ${S}/>
      <path d="M12 32 H46 M12 37.5 H44" stroke="#EAB52E" stroke-width="1.7"/>
      <rect x="49" y="26" width="7.5" height="18" rx="3.4" fill="#4A4468" ${S}/>
      <circle cx="52.7" cy="35" r="4.6" fill="#2A2140"/>
      <circle cx="52.7" cy="35" r="2.4" fill="#FF9D3C"/>
      <rect x="22" y="18.5" width="9" height="7" rx="3" fill="#4A4468" ${S}/>
      <circle cx="26.5" cy="18.5" r="3.4" fill="#6B7390" ${S2}/>
      <circle cx="26.5" cy="18.5" r="1.4" fill="#2A2140"/>
      <rect x="24" y="41.5" width="7" height="9" rx="2.8" fill="#8A5A2B" ${S2}/>
      <rect x="3" y="27" width="8" height="16" rx="3.6" fill="#A5713C" ${S}/>
      <path d="M8.6 27 Q13.5 22 12.5 27.5 Q11.5 31 6.5 30.5" fill="#FFE37A" ${S2}/>
      <path d="M53.5 30.5 Q57 33.5 53.5 36.5" stroke="#FFE37A" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M56 36 L60 35.5 M57.5 40 L61 41 M54 44 Q57 47 53.5 49" stroke="#FF9D3C" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M10 12 L12.5 9.5 M14 17 L17.5 16.5" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M44 8 L46.5 5.5" stroke="#FF9D3C" stroke-width="2.6" stroke-linecap="round"/>` },
  // ICE CREAM DAGGER — an icy dagger: frost blade, caramel guard, waffle-cone grip, scoop pommel
  frostyEvo: { vb: '0 0 64 64', body: `
    <defs><linearGradient id="icB" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EAFBFF"/><stop offset=".55" stop-color="#9FE8F5"/><stop offset="1" stop-color="#4CD7E8"/>
    </linearGradient>
    <radialGradient id="icG" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(200,245,255,.8)"/><stop offset="1" stop-color="rgba(76,215,232,0)"/>
    </radialGradient></defs>
    <circle cx="32" cy="20" r="17" fill="url(#icG)"/>
    <g transform="rotate(45 32 32)">
      <path d="M31 3 L34.5 3 L35.8 8 L34.8 34 L29.6 34 L30.6 8 Z" fill="url(#icB)" ${S2}/>
      <path d="M31.7 6.5 L32.4 30 M33.6 8 L33.6 30" stroke="#7EE7F5" stroke-width="1.2"/>
      <path d="M30.4 12 L26 17.5 M35 14 L39.5 19" stroke="#EAFBFF" stroke-width="2" stroke-linecap="round"/>
      <path d="M42 8.5 L45.5 5.5 M44.5 13 L49 11.5" stroke="#BFEFFF" stroke-width="2" stroke-linecap="round"/>
      <rect x="20" y="34" width="25" height="4.6" rx="2.2" fill="#C98A4B" ${S2}/>
      <path d="M22.5 34 Q32 31.5 41.5 34" stroke="#E8A85C" stroke-width="1.8" fill="none"/>
      <rect x="28.6" y="38.6" width="8.2" height="13.5" rx="2" fill="#E8A85C" ${S}/>
      <path d="M28.6 41.4 H36.8 M28.6 44.6 H36.8 M28.6 47.8 H36.8" stroke="#A3692F" stroke-width="1.7"/>
      <path d="M32.7 41.4 V47.8 M32.7 44.6 V52.1" stroke="#A3692F" stroke-width="1.7"/>
      <ellipse cx="32" cy="55.5" rx="6.6" ry="5.4" fill="#FFF7E8" ${S}/>
      <ellipse cx="32" cy="51.5" rx="4.6" ry="3.2" fill="#FFFFFF" ${S2}/>
      <circle cx="32" cy="46.8" r="2.6" fill="#F43F5E" ${S2}/>
      <path d="M28.5 58.5 Q32 61 35.5 58.5" stroke="#E8DFCC" stroke-width="1.8" fill="none"/>
    </g>` },
  // ROCKORN BLASTER — the popcorn cannon now fires ROCKS: stone bucket, cracked barrel, rubble charge
  popcornEvo: { vb: '0 0 64 64', body: `
    <defs><linearGradient id="rbS" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8B93A8"/><stop offset="1" stop-color="#5A6178"/>
    </linearGradient></defs>
    <g transform="rotate(-35 30 38)">
      <rect x="26" y="33.5" width="26" height="10" rx="4.5" fill="url(#rbS)" ${S}/>
      <rect x="48" y="31.5" width="5.5" height="13.8" rx="2.4" fill="#3D4358" ${S2}/>
      <path d="M33 34 L31.5 38.5 M39 35.5 L37.5 40 M45 34 L43.5 38.5" stroke="#454B60" stroke-width="1.8"/>
      <path d="M50 36 Q54 35 54.5 38" stroke="#FF9D3C" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M10.5 34 Q8.5 27.5 15.5 24.5 Q20 22.5 22.5 26.5" fill="#6E7589" ${S2}/>
    <path d="M15 27 L17 30 L14.5 31 Z" fill="#8B93A8" stroke="${C.ink}" stroke-width="1.6"/>
    <path d="M7.5 41 L28 41 L25 59.5 L11 59.5 Z" fill="#9AA0B4" ${S}/>
    <path d="M12.5 41 L14 59.5 M17.8 41 L17.8 59.5 M23 41 L21.5 59.5" stroke="#6E7589" stroke-width="3" fill="none"/>
    <path d="M13 48 L15.5 50.5 M21 45 L19 47.5" stroke="#454B60" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M45 15 L50 12 L54.5 15.5 L52 20.5 L46 19.5 Z" fill="#8B93A8" ${S}/>
    <path d="M55 20 L59.5 17.5 L63 21 L59 24.5 Z" fill="#6E7589" ${S}/>
    <path d="M41 9 L44.5 4.5 L48.5 8.5 Z" fill="#9AA0B4" ${S}/>
    <path d="M56 6 L59 8.5 M60.5 13 L63.5 12.5 M35.5 5 L38 2.5" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M58 28 L61.5 26.5" stroke="#FF9D3C" stroke-width="2.6" stroke-linecap="round"/>` },
  // CHEESE BALLISTA — the crossbow upgraded: massive cheese-wedge bow arms, windlass winch, giant loaded bolt
  cheeseEvo: { vb: '0 0 64 64', body: `
    <defs><linearGradient id="cbA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE37A"/><stop offset=".55" stop-color="#FFC93C"/><stop offset="1" stop-color="#E8A33C"/>
    </linearGradient>
    <radialGradient id="cbG" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,220,120,.8)"/><stop offset="1" stop-color="rgba(255,180,60,0)"/>
    </radialGradient></defs>
    <circle cx="48" cy="20" r="9" fill="url(#cbG)"/>
    <path d="M26 22 Q10 20 7 33" fill="none" stroke="${C.ink}" stroke-width="8"/>
    <path d="M26 22 Q10 20 7 33" fill="none" stroke="#E8A33C" stroke-width="4.6"/>
    <path d="M26 22 Q42 20 45 33" fill="none" stroke="${C.ink}" stroke-width="8"/>
    <path d="M26 22 Q42 20 45 33" fill="none" stroke="#E8A33C" stroke-width="4.6"/>
    <circle cx="12" cy="28" r="2.4" fill="#FFF3C4" stroke="${C.ink}" stroke-width="1.4"/>
    <circle cx="18" cy="24" r="2" fill="#FFF3C4" stroke="${C.ink}" stroke-width="1.4"/>
    <circle cx="40" cy="24" r="2.2" fill="#FFF3C4" stroke="${C.ink}" stroke-width="1.4"/>
    <path d="M7 33 L26 30 L45 33" fill="none" stroke="#FFF7E8" stroke-width="2.2"/>
    <path d="M24.5 8 L32 5 L30.5 12.5 Z" fill="#4A4468" ${S2}/>
    <path d="M28 6.5 L31 10" stroke="#FFE37A" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M26 14 L26 30" stroke="#FFE37A" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M22 30 L30 30 L28.4 40 L23.6 40 Z" fill="url(#cbA)" ${S2}/>
    <path d="M23.9 32.4 H28.1 M23.4 35.4 H28.6" stroke="#C98A1E" stroke-width="1.5"/>
    <rect x="10" y="38" width="34" height="7.5" rx="3.4" fill="#8A5A2B" ${S}/>
    <path d="M15 41.8 H39" stroke="#5E3D1B" stroke-width="1.7"/>
    <circle cx="18" cy="52" r="5.5" fill="#6B4FA8" ${S}/><circle cx="18" cy="52" r="1.8" fill="#2A2140"/>
    <circle cx="36" cy="52" r="5.5" fill="#6B4FA8" ${S}/><circle cx="36" cy="52" r="1.8" fill="#2A2140"/>
    <rect x="30" y="38" width="9" height="9" rx="2.4" fill="#4A4468" ${S2}/>
    <path d="M31.8 40.5 L37.2 44.5 M31.8 44.5 L37.2 40.5" stroke="#FFE37A" stroke-width="1.6"/>
    <path d="M56 8 L58.8 5.2 M54.5 13 L58.5 12.5" stroke="#FFE37A" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M52 40 Q56 43 52.5 45.5" fill="none" stroke="#4A4468" stroke-width="3" stroke-linecap="round"/>` },
  // DRAGON'S HELLFIRE — flamethrower with a dragon-head nozzle and scale-plated hellfire tank
  chiliEvo: { vb: '0 0 64 64', body: `
    <defs><radialGradient id="dhG" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FF9D3C"/><stop offset="1" stop-color="rgba(244,63,94,0)"/>
    </radialGradient></defs>
    <circle cx="55" cy="23" r="10" fill="url(#dhG)"/>
    <path d="M53 30 Q60 36 52 40 Q44 43 43.5 35 Q43 27.5 50 26.5 Q52 27.5 53 30 Z" fill="#C22744" ${S}/>
    <path d="M51.5 32.5 Q56 35.5 52.5 37.5" fill="none" stroke="#FF9D3C" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="50.5" cy="30.5" r="1.7" fill="#FFF3B0" stroke="#2A2140" stroke-width="1.4"/>
    <path d="M52.5 26.5 L55 21.5 M56.5 29 L61.5 27.5" fill="none" stroke="#C22744" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M58 24 L61 21.5" stroke="#FFD93D" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="36" y="27" width="11" height="9" rx="3.4" fill="#4A4468" ${S}/>
    <rect x="44.5" y="25.5" width="4.5" height="12" rx="2.1" fill="#2A2140" ${S2}/>
    <path d="M6.5 42 Q4.5 31 17 30.5 L37 30 Q43.5 30.5 43.5 37 Q43.5 43.5 36.5 43.5 L12.5 43.5 Q7 43.5 6.5 42 Z" fill="#C22744" ${S}/>
    <path d="M13 34 Q14 36.5 17 36.5 Q20 36.5 21 34 Q22 36.5 25 36.5 Q28 36.5 29 34 Q30 36.5 33 36.5" fill="none" stroke="#8F1D36" stroke-width="2.2"/>
    <path d="M11 31 Q5.5 27 6 22 Q10.5 21 12 26 Q15 22.5 18.5 25 Q17 30 11 31 Z" fill="#5CB643" ${S2}/>
    <rect x="18" y="43" width="6" height="10" rx="2.6" fill="#2A2140" ${S2}/>
    <rect x="29" y="43" width="6" height="10" rx="2.6" fill="#2A2140" ${S2}/>
    <path d="M38 41 Q43 47 37.5 49.5" fill="none" stroke="#4A4468" stroke-width="3"/>
    <path d="M59 36 L63 35 M57.5 41 L61.5 41.5" stroke="#FF9D3C" stroke-width="2.6" stroke-linecap="round"/>` },

  // ================= UNIQUE UPGRADE ICONS (one dedicated icon per upgrade — no reuse) =================
  // STAT: STRONG ARM — flexed bicep punching
  armStrong: `<path d="M7 34 Q5 21 16 17 L26 14 Q35 12 39 19 Q42 25 37 29 Q33 32 29 29 Q25 26 21 29 L17 35 Q12 40 7 34 Z" fill="${C.orange}" ${S}/>
    <circle cx="38" cy="21" r="6.5" fill="#ff9d3c" ${S}/>
    <path d="M35 21 H41 M38 18 V24" stroke="${C.ink}" stroke-width="2"/>
    <path d="M44 8 L46.5 11 M42 4 L44 7" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>`,
  // STAT: SWIFT HANDS — triple speed chevrons
  swiftHands: `<path d="M6 13 L17 24 L6 35" fill="none" stroke="#FFD93D" stroke-width="6" stroke-linecap="round"/>
    <path d="M6 13 L17 24 L6 35" fill="none" stroke="${C.ink}" stroke-width="2"/>
    <path d="M19 13 L30 24 L19 35" fill="none" stroke="#FFD93D" stroke-width="6" stroke-linecap="round"/>
    <path d="M19 13 L30 24 L19 35" fill="none" stroke="${C.ink}" stroke-width="2"/>
    <path d="M32 16 L41 24 L32 32" fill="none" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 16 L41 24 L32 32" fill="none" stroke="${C.ink}" stroke-width="2"/>`,
  // STAT: IRON STOMACH — riveted iron stew pot
  ironBelly: `<path d="M18 11 Q16 7 21 5 M28 11 Q26 7 31 5" fill="none" stroke="#B9B3CC" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="7" y="18" width="34" height="7" rx="3.5" fill="${C.steelD}" ${S}/>
    <path d="M10 24 H38 L35 38 Q34 42 30 42 H18 Q14 42 13 38 Z" fill="${C.steel}" ${S}/>
    <circle cx="15" cy="30" r="1.7" fill="${C.steelD}"/><circle cx="33" cy="30" r="1.7" fill="${C.steelD}"/>
    <path d="M20 31 L24 35 M28 31 L24 35" stroke="${C.cream}" stroke-width="2.6" stroke-linecap="round"/>`,
  // STAT: NATURAL RECOVERY — healing leaf-cross heart
  regenLeaf: `<path d="M24 41 C8 29 10 13 20 13 C24 13 24 18 24 18 C24 18 24 13 28 13 C38 13 40 29 24 41 Z" fill="${C.pink}" ${S}/>
    <rect x="21" y="20" width="6" height="13" rx="1.5" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.6"/>
    <rect x="17.5" y="23.5" width="13" height="6" rx="1.5" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.6"/>
    <path d="M36 8 Q42 6 42 11 Q38 14 35 11 Q34 9 36 8 Z" fill="${C.green}" ${S2}/>`,
  // STAT: QUICK FEET — winged sneaker
  wingShoe: `<path d="M8 36 V24 Q8 19 13 19 H22 Q30 19 34 25 L38 29 Q43 31 43 35 V36 Z" fill="${C.orange}" ${S}/>
    <path d="M14 36 V28 M22 36 V28 M30 36 V29" stroke="${C.ink}" stroke-width="2" fill="none"/>
    <path d="M9 22 Q2 17 4 11 Q10 10 13 16 Q14 12 19 14 Q19 19 13 21 Z" fill="${C.cream}" ${S2}/>
    <path d="M12 40 H40" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`,
  // STAT: SHARP INSTINCTS — crosshair eye
  critEye: `<path d="M5 24 Q24 6 43 24 Q24 42 5 24 Z" fill="${C.cream}" ${S}/>
    <circle cx="24" cy="24" r="8" fill="${C.purple}" ${S}/>
    <circle cx="24" cy="24" r="3" fill="${C.red}"/>
    <path d="M24 12 V17 M24 31 V36 M12 24 H17 M31 24 H36" stroke="${C.red}" stroke-width="2.8" stroke-linecap="round"/>`,
  // STAT: LUCKY APPETITE — XP star with plus
  xpStar: `<path d="M22 4 L27 15 L39 17 L30 26 L32 38 L22 32 L12 38 L14 26 L5 17 L17 15 Z" fill="${C.gold}" ${S}/>
    <circle cx="38" cy="37" r="7.5" fill="${C.green}" ${S}/>
    <path d="M38 33.5 V40.5 M34.5 37 H41.5" stroke="${C.cream}" stroke-width="3" stroke-linecap="round"/>`,
  // STAT: EXTENDED REACH — telescope
  rangeScope: `<g transform="rotate(-28 22 24)">
    <rect x="4" y="19" width="20" height="9" rx="3" fill="${C.steel}" ${S}/>
    <rect x="24" y="16" width="11" height="15" rx="3.5" fill="${C.cyan}" ${S}/>
    <ellipse cx="35" cy="23.5" rx="2.6" ry="5.5" fill="${C.cream}" ${S2}/>
    </g>
    <path d="M16 36 L12 45 M28 33 L33 45 M22 35 V45" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M40 7 L43 10 M44 4 L46 6" stroke="#FFD93D" stroke-width="2.6" stroke-linecap="round"/>`,
  // STAT: THICK SKIN — double armor plates
  armorPlate: `<path d="M29 4 L42 9 V20 Q42 32 29 38 Q16 32 16 20 V9 Z" fill="${C.steel}" ${S}/>
    <path d="M19 12 L32 17 V28 Q32 40 19 46 Q6 40 6 28 V17 Z" fill="${C.cyan}" ${S}/>
    <path d="M12 24 L26 29 M19 12 V44" stroke="${C.ink}" stroke-width="2" fill="none" opacity=".5"/>`,
  // STAT: GREEDY APPETITE — bulging money bag
  moneyBag: `<rect x="19" y="4" width="10" height="7" rx="2.5" fill="${C.brown}" ${S}/>
    <path d="M19 11 L14 18 Q8 25 10 33 Q12 43 24 43 Q36 43 38 33 Q40 25 34 18 L29 11 Z" fill="${C.gold}" ${S}/>
    <path d="M17 15 Q24 12 31 15" stroke="${C.ink}" stroke-width="2" fill="none"/>
    <circle cx="24" cy="29" r="7.5" fill="${C.green}" ${S}/>
    <path d="M24 25 V33 M21 29 H27" stroke="${C.cream}" stroke-width="2.8" stroke-linecap="round"/>`,
  // UNIQUE: VAMPIRIC APPETITE — fang with blood drop
  fang: `<path d="M13 7 Q24 3 35 7 L33 24 Q31 39 24 44 Q17 39 15 24 Z" fill="${C.cream}" ${S}/>
    <path d="M17 14 Q24 11 31 14" stroke="${C.ink}" stroke-width="2.2" fill="none"/>
    <path d="M24 26 Q27.5 31 26.5 36 Q25.5 40 24 40 Q22.5 40 21.5 36 Q20.5 31 24 26 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="1.8"/>
    <path d="M40 10 Q45 15 44 19 Q43 23 40 22 Q37 21 38 16 Q39 12 40 10 Z" fill="${C.red}" ${S2}/>`,
  // UNIQUE: FOOD COMPANION — pizza slice pal
  pizzaPet: `<path d="M9 15 L39 10 L27 44 Z" fill="${C.gold}" ${S}/>
    <path d="M9 15 Q24 5 39 10" fill="none" stroke="${C.brown}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="18" cy="21" r="3" fill="${C.red}" ${S2}/>
    <circle cx="27" cy="19" r="2.6" fill="${C.red}" ${S2}/>
    <circle cx="21" cy="27" r="2" fill="${C.ink}"/><circle cx="28" cy="26" r="2" fill="${C.ink}"/>
    <path d="M22 32 Q25 34 28 32" fill="none" stroke="${C.ink}" stroke-width="2"/>`,
  // UNIQUE: BERSERK MODE — flaming fist
  rageFist: `<path d="M23 3 Q30 9 28 15 Q27 19 23 19 Q19 19 18 15 Q17 9 23 3 Z" fill="${C.red}" stroke="${C.ink}" stroke-width="2"/>
    <path d="M23 10 Q26 13 25 16 Q24 18 23 17 Q21 16 22 13 Z" fill="#FFD93D"/>
    <rect x="9" y="21" width="30" height="22" rx="8" fill="${C.orange}" ${S}/>
    <path d="M9 30 H39 M18 21 V30 M27 21 V30" stroke="${C.ink}" stroke-width="2.4" fill="none"/>
    <path d="M13 43 H35" stroke="#c22744" stroke-width="3" stroke-linecap="round"/>`,
  // UNIQUE: LAST STAND — fortress shield
  fortShield: `<path d="M24 3 V9" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 3 L33 6 L24 9 Z" fill="${C.red}" ${S2}/>
    <path d="M24 9 L40 15 V27 Q40 39 24 45 Q8 39 8 27 V15 Z" fill="${C.cyan}" ${S}/>
    <path d="M12 21 H36 M12 28 H36 M20 15 V21 M28 15 V21 M16 28 V35 M32 28 V35" stroke="${C.ink}" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M18 33 L23 38 L32 27" fill="none" stroke="${C.cream}" stroke-width="3.6" stroke-linecap="round"/>`,
  // UNIQUE: ADRENALINE RUSH — boost syringe
  adrenSyringe: `<g transform="rotate(-35 24 26)">
    <rect x="8" y="21" width="21" height="11" rx="2.5" fill="${C.cream}" ${S}/>
    <rect x="29" y="23.5" width="5" height="6" fill="${C.steel}" ${S2}/>
    <path d="M34 26.5 H44" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M13 26.5 H24" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="4" y="19" width="5" height="15" rx="2" fill="${C.steelD}" ${S2}/>
    </g>
    <path d="M36 6 L40 12 L36 12 L39 18" fill="none" stroke="#FFD93D" stroke-width="3" stroke-linecap="round"/>`,
  // WUNIQUE: TRIPLE IMPALER — trident spear
  trident: `<path d="M24 8 V44" stroke="#FFD93D" stroke-width="6" stroke-linecap="round"/>
    <path d="M24 8 V44" stroke="${C.ink}" stroke-width="2" fill="none"/>
    <path d="M11 14 V30 M37 14 V30" stroke="#FFD93D" stroke-width="5" stroke-linecap="round"/>
    <path d="M11 14 V30 M37 14 V30" stroke="${C.ink}" stroke-width="1.8" fill="none"/>
    <path d="M24 4 L29 13 H19 Z" fill="#FFD93D" ${S2}/>
    <path d="M11 10 L15 18 H7 Z" fill="#FFD93D" ${S2}/>
    <path d="M37 10 L41 18 H33 Z" fill="#FFD93D" ${S2}/>
    <rect x="19" y="38" width="10" height="7" rx="2.5" fill="${C.steelD}" ${S2}/>`,
  // WUNIQUE: FRY-NADO — golden fry tornado
  tornado: `<rect x="18" y="3" width="4" height="10" rx="2" fill="#FFE37A" ${S2}/>
    <rect x="26" y="2" width="4" height="11" rx="2" fill="#FFD93D" ${S2}/>
    <path d="M5 17 H43 M9 24 H37 M13 31 H31 M17 38 H27 M20 45 H25" fill="none" stroke="${C.cyan}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M5 17 H43 M9 24 H37 M13 31 H31 M17 38 H27" fill="none" stroke="${C.ink}" stroke-width="1.6" opacity=".5"/>`,
  // WUNIQUE: CHERRY CLUSTER — triple cherry bomblets
  cherrySplit: `<path d="M24 4 Q14 6 13 13 M24 4 Q34 6 35 13 M24 4 V26" fill="none" stroke="#5CB643" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="12" cy="18" r="6" fill="${C.red}" ${S}/>
    <circle cx="36" cy="18" r="6" fill="${C.red}" ${S}/>
    <circle cx="24" cy="34" r="8" fill="${C.red}" ${S}/>
    <path d="M18 12 L14 8 M30 12 L34 8" stroke="#FF9D3C" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="10" cy="16" rx="1.8" ry="1.3" fill="#FFB3C4"/><ellipse cx="34" cy="16" rx="1.8" ry="1.3" fill="#FFB3C4"/>`,
  // WUNIQUE: SUGAR SKYFALL — star rain cloud
  skyFall: `<ellipse cx="24" cy="12" rx="17" ry="8" fill="${C.cream}" ${S}/>
    <path d="M9 24 L10.6 28 L15 28.6 L11.8 31.4 L12.8 36 L9 33.6 L5.2 36 L6.2 31.4 L3 28.6 L7.4 28 Z" fill="#FFD93D" ${S2}/>
    <path d="M27 30 L28.6 34 L33 34.6 L29.8 37.4 L30.8 42 L27 39.6 L23.2 42 L24.2 37.4 L21 34.6 L25.4 34 Z" fill="${C.gold}" ${S2}/>
    <path d="M38 22 L39.3 25.4 L43 26 L40.2 28.4 L41 32 L38 30 L35 32 L35.8 28.4 L33 26 L36.7 25.4 Z" fill="#FFE37A" ${S2}/>`,
  // WUNIQUE: SEED STORM — seed burst
  seedBurst: `<ellipse cx="24" cy="26" rx="9" ry="8" fill="#7ED957" ${S}/>
    <path d="M24 18 Q27 20 24 23 Q21 20 24 18 Z" fill="${C.ink}"/>
    <ellipse cx="7" cy="14" rx="3" ry="4" transform="rotate(-35 7 14)" fill="${C.ink}" ${S2}/>
    <ellipse cx="41" cy="13" rx="3" ry="4" transform="rotate(30 41 13)" fill="${C.ink}" ${S2}/>
    <ellipse cx="43" cy="33" rx="3" ry="4" transform="rotate(80 43 33)" fill="${C.ink}" ${S2}/>
    <ellipse cx="5" cy="34" rx="3" ry="4" transform="rotate(-75 5 34)" fill="${C.ink}" ${S2}/>
    <path d="M12 8 L15 12 M36 7 L33 11 M45 24 L41 25 M3 23 L7 24" stroke="#FFD93D" stroke-width="2.4" stroke-linecap="round"/>`,
  // WUNIQUE: MELON ROLLER — rolling slice
  melonSlice: `<path d="M7 37 A17 17 0 1 1 41 37 Z" fill="${C.red}" ${S}/>
    <path d="M7 37 A17 17 0 0 1 41 37" fill="none" stroke="#5CB643" stroke-width="6"/>
    <path d="M7 37 A17 17 0 0 1 41 37" fill="none" stroke="${C.ink}" stroke-width="1.8"/>
    <path d="M24 8 V37 M14 12 L24 37 M34 12 L24 37" stroke="#FFB3C4" stroke-width="2" fill="none"/>
    <ellipse cx="24" cy="26" rx="2" ry="2.6" fill="${C.ink}"/><ellipse cx="17" cy="18" rx="1.7" ry="2.3" fill="${C.ink}"/><ellipse cx="31" cy="18" rx="1.7" ry="2.3" fill="${C.ink}"/>
    <path d="M4 43 Q10 40 14 43 M34 43 Q40 40 44 43" stroke="#9be24b" stroke-width="2.6" stroke-linecap="round" fill="none"/>`,
  // WUNIQUE: BANANA OVERCHARGE — banana nuke core
  bananaNuke: `<circle cx="24" cy="24" r="16" fill="#FFE37A" ${S}/>
    <circle cx="24" cy="24" r="3.4" fill="${C.ink}"/>
    <path d="M24 24 L24 11 A13 13 0 0 1 35.2 17.5 Z" fill="${C.ink}"/>
    <path d="M24 24 L35.2 30.5 A13 13 0 0 1 12.8 30.5 Z" fill="${C.ink}"/>
    <path d="M24 24 L12.8 30.5 A13 13 0 0 1 12.8 17.5 L24 24 Z" fill="${C.ink}" transform="rotate(120 24 24)" opacity="0"/>
    <path d="M24 24 L11 24 A13 13 0 0 1 24 11" fill="${C.ink}"/>
    <path d="M40 34 Q44 38 42 42" stroke="#FFD93D" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  // WUNIQUE: PEEL MINEFIELD — banana peel trap
  peel: `<path d="M24 12 Q13 16 11 28 Q10 36 17 33 L24 29 L31 33 Q38 36 37 28 Q35 16 24 12 Z" fill="#FFE37A" ${S}/>
    <path d="M24 12 L24 29 M17 33 Q14 26 20 20 M31 33 Q34 26 28 20" stroke="#EAB52E" stroke-width="2" fill="none"/>
    <circle cx="24" cy="12" r="3" fill="${C.brown}" ${S2}/>
    <path d="M8 40 Q16 36 24 40 Q32 44 40 40" fill="none" stroke="#5CB643" stroke-width="2.6" stroke-linecap="round"/>`,
  // WUNIQUE: ABSOLUTE ZERO — snowflake
  snowflake: `<path d="M24 4 V44 M8 14 L40 34 M40 14 L8 34" fill="none" stroke="${C.ink}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M24 4 V44 M8 14 L40 34 M40 14 L8 34" fill="none" stroke="#BFEFFF" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M24 8 L20 12 M24 8 L28 12 M24 40 L20 36 M24 40 L28 36 M13 17 L18 17 M11 21 L15 19 M35 17 L30 17 M37 21 L33 19 M13 31 L18 31 M11 27 L15 29 M35 31 L30 31 M37 27 L33 29" fill="none" stroke="#BFEFFF" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="24" cy="24" r="3.4" fill="#fff" stroke="${C.cyan}" stroke-width="1.6"/>`,
  // WUNIQUE: GLACIAL WAVE — frost shockwave
  frostWave: `<path d="M4 26 Q11 16 18 26 T32 26 T44 26" fill="none" stroke="${C.cyan}" stroke-width="5" stroke-linecap="round"/>
    <path d="M4 26 Q11 16 18 26 T32 26 T44 26" fill="none" stroke="${C.ink}" stroke-width="1.8" opacity=".55"/>
    <path d="M6 36 Q13 27 20 36 T34 36" fill="none" stroke="#BFEFFF" stroke-width="4" stroke-linecap="round"/>
    <path d="M20 8 L23 14 L17 14 Z" fill="#BFEFFF" ${S2}/>
    <path d="M31 5 L34 11 L28 11 Z" fill="#BFEFFF" ${S2}/>
    <circle cx="13" cy="9" r="1.6" fill="#fff"/><circle cx="40" cy="14" r="1.6" fill="#fff"/>`,
  // WUNIQUE: POPCORN FRENZY — popping kernels
  kernelPop: `<circle cx="15" cy="30" r="6.5" fill="${C.cream}" ${S}/>
    <circle cx="31" cy="26" r="8" fill="${C.cream}" ${S}/>
    <circle cx="23" cy="39" r="5.5" fill="${C.cream}" ${S}/>
    <path d="M28 22 Q30 19 33 20 M31 30 Q34 29 35 31" stroke="#E8D9B8" stroke-width="2" fill="none"/>
    <path d="M8 16 L11 20 M18 12 L19 17 M26 9 L27 14 M37 12 L35 16 M43 20 L39 22" stroke="#FFD93D" stroke-width="2.8" stroke-linecap="round"/>`,
  // WUNIQUE: BUTTERFIRE — burning butter pat
  butterCube: `<rect x="5" y="25" width="24" height="14" rx="3" fill="#FFE37A" ${S}/>
    <path d="M5 25 L12 18 H36 L29 25 Z" fill="#FFF7D6" ${S}/>
    <path d="M12 18 L12 32 M19 18 L19 25" stroke="#EAB52E" stroke-width="2" fill="none"/>
    <path d="M39 8 Q45 14 44 20 Q43 26 39 25 Q35 24 36 18 Q37 12 39 8 Z" fill="${C.orange}" ${S}/>
    <path d="M39 14 Q42 18 41 21 Q40 23 39 22 Q37 21 38 18 Z" fill="#FFD93D"/>`,
  // WUNIQUE: EXTRA MATURE — aged cheese wedge
  cheeseShard: `<path d="M6 31 L38 18 L35 39 L10 42 Z" fill="${C.gold}" ${S}/>
    <circle cx="18" cy="32" r="3.2" fill="#E8A33C" stroke="${C.ink}" stroke-width="1.6"/>
    <circle cx="29" cy="30" r="2.4" fill="#E8A33C" stroke="${C.ink}" stroke-width="1.6"/>
    <circle cx="25" cy="37" r="1.8" fill="#E8A33C"/>
    <path d="M42 8 L44 12 L40 12 Z" fill="${C.gold}" ${S2}/>
    <path d="M44 18 L46 21 L42 22 Z" fill="${C.gold}" ${S2}/>
    <path d="M36 6 L37 9" stroke="#FFD93D" stroke-width="2.4" stroke-linecap="round"/>`,
  // WUNIQUE: EXPLOSIVE ARROWS — boom bolt
  boomArrow: `<path d="M5 31 H20 M13 24 L22 31 L13 38" fill="none" stroke="#FFD93D" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M5 31 H20 M13 24 L22 31 L13 38" fill="none" stroke="${C.ink}" stroke-width="1.8"/>
    <path d="M22 31 L33 22" fill="none" stroke="#FFC93C" stroke-width="4" stroke-linecap="round"/>
    <circle cx="37" cy="18" r="7" fill="${C.orange}" ${S}/>
    <path d="M37 8 L38.5 12 M47 18 L43 19.5 M37 28 L38.5 24 M27 18 L31 19.5 M31 10.5 L33 13.5 M43 10.5 L41 13.5" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`,
  // WUNIQUE: INFERNO SAUCE — hot sauce bottle
  sauceFire: `<rect x="12" y="19" width="15" height="24" rx="4" fill="${C.red}" ${S}/>
    <rect x="15" y="12" width="9" height="7" rx="2" fill="${C.green}" ${S2}/>
    <rect x="15" y="26" width="9" height="9" rx="1.5" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.6"/>
    <path d="M19 30 L19 31 M17 30 H21" stroke="${C.red}" stroke-width="1.8"/>
    <path d="M36 6 Q43 13 42 20 Q41 26 36.5 25 Q32 24 33.5 17 Q34.5 11 36 6 Z" fill="${C.orange}" ${S}/>
    <path d="M36 14 Q39 18 38.5 21 Q38 23 36.5 22 Q35 21 35.5 18 Z" fill="#FFD93D"/>`,
  // WUNIQUE: FLASHPOINT — fiery nova burst
  nova: `<path d="M24 4 L27.6 16.4 L39 9.6 L32.4 20.4 L44 24 L32.4 27.6 L39 38.4 L27.6 31.6 L24 44 L20.4 31.6 L9 38.4 L15.6 27.6 L4 24 L15.6 20.4 L9 9.6 L20.4 16.4 Z" fill="${C.orange}" ${S}/>
    <circle cx="24" cy="24" r="6.5" fill="#FFD93D" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="24" cy="24" r="2.6" fill="#FFF7E8"/>`,
  // SHOP: ESPRESSO — turbo coffee cup
  espresso: `<rect x="8" y="20" width="22" height="15" rx="4" fill="${C.cream}" ${S}/>
    <path d="M30 24 Q39 24 39 30 Q39 36 30 34" fill="none" stroke="${C.ink}" stroke-width="3"/>
    <path d="M6 40 H34" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M17 24 L14 30 L19 30 L16 35" fill="none" stroke="#F43F5E" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M13 14 Q11 10 15 7 M20 14 Q18 10 22 7" fill="none" stroke="#B9B3CC" stroke-width="2.6" stroke-linecap="round"/>`,
  // SHOP: JUICE BOX — fruit juice carton
  juiceBox: `<rect x="13" y="15" width="21" height="28" rx="4" fill="${C.cyan}" ${S}/>
    <path d="M13 15 L19 8 H28 L34 15 Z" fill="${C.orange}" ${S}/>
    <path d="M26 9 L33 3" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
    <rect x="17" y="22" width="13" height="12" rx="2" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.8"/>
    <circle cx="23.5" cy="28" r="3.4" fill="${C.red}" ${S2}/>
    <path d="M23.5 25 V28" stroke="${C.green}" stroke-width="2"/>`,
  // SHOP: PROTEIN SHAKE — gym bottle
  shakeBottle: `<rect x="15" y="17" width="18" height="26" rx="5" fill="#FFD93D" ${S}/>
    <rect x="17" y="10" width="14" height="7" rx="2.5" fill="${C.steel}" ${S}/>
    <path d="M19 10 V7 M29 10 V7" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="15" y="26" width="18" height="8" fill="${C.pink}" stroke="${C.ink}" stroke-width="2"/>
    <path d="M20 30 H28" stroke="${C.cream}" stroke-width="2.6" stroke-linecap="round"/>`,
  // UI: INVENTORY — a chef backpack with a wooden spoon sticking out
  bag: `<path d="M13 18 Q13 10 24 10 Q35 10 35 18 L37 36 Q37 41 32 41 L16 41 Q11 41 11 36 Z" fill="#A5713C" ${S}/>
    <path d="M17 18 Q17 13 24 13 Q31 13 31 18" fill="none" stroke="#5E3D1B" stroke-width="2.6"/>
    <path d="M10 24 Q4 26 6 32 Q7.5 36 11 34" fill="none" ${S}/>
    <path d="M38 24 Q44 26 42 32 Q40.5 36 37 34" fill="none" ${S}/>
    <rect x="18" y="26" width="12" height="10" rx="3" fill="#8A5A2B" ${S2}/>
    <circle cx="24" cy="31" r="2.2" fill="#FFD93D" ${S2}/>
    <path d="M40 8 L36 16 M36 8 L40 16" stroke="#FFD93D" stroke-width="2.4" stroke-linecap="round"/>`,
  // UI: DAILY MENU — a cafe menu board with a cloche dish
  dailyBoard: `<rect x="6" y="8" width="36" height="30" rx="4" fill="#3D2F5A" ${S}/>
    <rect x="9.5" y="11.5" width="29" height="23" rx="2.6" fill="#4A3B6E" stroke="#2A2140" stroke-width="2"/>
    <path d="M17 31 Q24 22 31 31 Z" fill="#FFF7E8" ${S2}/>
    <circle cx="24" cy="20" r="1.8" fill="#FFD93D"/>
    <path d="M24 24 V22" stroke="#FFF7E8" stroke-width="2" stroke-linecap="round"/>
    <path d="M14 15.5 L20 15.5 M28 15.5 L34 15.5" stroke="#FFD93D" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M20 40 L14 45 M28 40 L34 45" stroke="#8A5A2B" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M40 12 L43 9.5 M41 17 L44.5 16.5" stroke="#FFD93D" stroke-width="2.4" stroke-linecap="round"/>`,
  // ITEM: RECIPE CARD — a stained recipe note with a folded corner and red ribbon
  recipe: `<path d="M11 6 H29 L38 15 V42 Q38 44 36 44 H13 Q11 44 11 42 Z" fill="#FFF7E8" ${S}/>
    <path d="M29 6 V15 H38" fill="#E8DFCC" ${S2}/>
    <path d="M15 21 H27 M15 26 H34 M15 31 H30" stroke="#9C93B8" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="18" cy="37" r="3.4" fill="#FFD93D" ${S2}/>
    <path d="M30 40 L34 44" stroke="#F43F5E" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M8 12 Q11 14 8 17" fill="none" stroke="#9BE24B" stroke-width="2.4" stroke-linecap="round"/>`,
  // UI: WARN — warning triangle (replaces emoji)
  warn: `<path d="M24 5 L45 41 H3 Z" fill="#FFD93D" ${S}/>
    <rect x="22" y="16" width="4.4" height="12" rx="2.2" fill="${C.ink}"/>
    <circle cx="24.2" cy="34" r="2.8" fill="${C.ink}"/>`,
};

export function icon(name, size = 40, cls = '') {
  const def = ICONS[name] || ICONS.star;
  const vb = typeof def === 'string' ? '0 0 48 48' : def.vb;
  const body = typeof def === 'string' ? def : def.body;
  return `<svg class="${cls}" viewBox="${vb}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}
export const ICON_NAMES = Object.keys(ICONS);
