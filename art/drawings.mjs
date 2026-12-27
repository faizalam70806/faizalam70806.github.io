// Flat drawings, made for this page. art/pencil.py colours them in like pencil on paper.
// class "c": a coloured stroke. Everything else gets a graphite outline.
export const PENCILS = { red: '#d8342a', orange: '#f08c1f', green: '#2f9150', blue: '#2466cc', violet: '#8146b8', yellow: '#f8cb2a' };
const P = PENCILS, INK = '#3a3d4a';

/** Things on the table. `a` moves, `b` stays. `top` is what lies above. */
export const toys = {
  anvil: { top: 'a',
    b: `<path fill="#5f6f96" d="M10 46h22v-8h70v14c-18 2-28 8-28 17 0 6 4 9 13 11v14H28V80c10-2 14-5 14-11 0-8-20-6-32-23z"/><path fill="#8c9cc4" d="M32 38h70v7H32z"/>`,
    a: `<path fill="${P.yellow}" d="M56 4l4 10 10 3-10 4-4 10-4-10-10-4 10-3z"/><path fill="${P.orange}" d="M86 10l3 7 7 2-7 3-3 7-3-7-7-3 7-2zM32 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>` },
  gauge: { top: 'a',
    b: `<path fill="#a9713a" d="M51 82h18v14H51z"/><circle cx="60" cy="48" r="41" fill="${P.green}"/><circle cx="60" cy="48" r="32" fill="#fff"/><path class="c" stroke="${P.red}" stroke-width="7" d="M80 30a27 27 0 0 1 6 24"/><path class="c" stroke="${P.blue}" stroke-width="4" d="M34 56a27 27 0 0 1 7-27M51 23a27 27 0 0 1 16-1"/>`,
    a: `<path fill="${INK}" d="M56 52L36 34l27 11z"/><circle cx="60" cy="48" r="6" fill="${P.red}"/>` },
  boat: { top: 'b',
    a: `<path fill="#fff" d="M60 10l26 46H34z"/><path fill="#cfe0fa" d="M60 10l26 46H60z"/><path fill="#fff" d="M10 52h100L88 82H32z"/><path fill="#a9c6f5" d="M60 56l50-4L88 82H60z"/><path fill="${P.red}" d="M60 10V1l13 5z"/>`,
    b: `<path fill="${P.blue}" d="M4 84c8-8 17-8 25 0 8-8 17-8 25 0 8-8 17-8 25 0 8-8 17-8 25 0l12-3v15H4z"/>` },
  ball: { top: 'a',
    b: `<ellipse cx="60" cy="92" rx="25" ry="4" fill="#9aa1b3"/>`,
    a: `<circle cx="60" cy="58" r="31" fill="#c4dc34"/><path class="w" d="M37 37c15 9 15 33 0 42M83 37c-15 9-15 33 0 42"/>` },
  train: { top: 'a',
    b: `<path fill="#a9713a" d="M8 88h10v7H8zM32 88h10v7H32zM56 88h10v7H56zM80 88h10v7H80zM104 88h10v7h-10z"/><path fill="#8c93a8" d="M2 84h116v5H2z"/>`,
    a: `<path fill="${P.violet}" d="M12 28h90c8 0 13 9 14 24v22H4V36a8 8 0 0 1 8-8z"/><path fill="#fff3d8" d="M4 54h112v8H4z"/><path fill="#bfe0f7" d="M12 35h20v15H12zM39 35h20v15H39zM66 35h16v15H66zM89 35h11c6 0 9 6 10 15H89z"/><circle cx="25" cy="76" r="8" fill="${INK}"/><circle cx="46" cy="76" r="8" fill="${INK}"/><circle cx="76" cy="76" r="8" fill="${INK}"/><circle cx="97" cy="76" r="8" fill="${INK}"/>` },
  car: { top: 'a',
    b: `<path class="c" stroke="#9aa1b3" stroke-width="3" d="M2 62h12M0 72h9M4 52h7"/>`,
    a: `<path fill="${P.red}" d="M18 48h6v16h-6z"/><path fill="${INK}" d="M12 42h20v7H12z"/><path fill="${P.red}" d="M22 72l4-14 22-4 10-9h12l5 10 28 6 11 7v6z"/><path fill="${P.yellow}" d="M74 56l27 6v4l-31-3z"/><circle cx="61" cy="44" r="7" fill="${P.blue}"/><circle cx="33" cy="74" r="14" fill="${INK}"/><circle cx="33" cy="74" r="5" fill="${P.yellow}"/><circle cx="92" cy="75" r="13" fill="${INK}"/><circle cx="92" cy="75" r="5" fill="${P.yellow}"/><path fill="${INK}" d="M104 80h15v5h-15z"/>` },
};

/** Pictures on the four sheets, 120 x 80. */
export const sheets = {
  forge: `<path fill="#ffe08a" d="M0 0h120v80H0z"/><path fill="#c98a4b" d="M0 62h120v18H0z"/><g transform="translate(20 14) scale(.68)">${toys.anvil.b}${toys.anvil.a}</g>`,
  tables: `<path fill="#cfeadb" d="M0 0h120v80H0z"/><path class="c" stroke="${P.red}" stroke-width="3" d="M46 26h14c8 0 6-8 14-8h6M46 38h12c8 0 5 20 14 20h8"/><path fill="#fff" d="M12 12h34v48H12z"/><path fill="${P.orange}" d="M12 12h34v11H12z"/><path fill="#fff" d="M80 8h30v26H80z"/><path fill="${P.blue}" d="M80 8h30v9H80z"/><path fill="#fff" d="M80 44h30v28H80z"/><path fill="${P.violet}" d="M80 44h30v9H80z"/><path class="w" d="M17 32h20M17 41h24M17 50h15M85 24h17M85 60h20M85 66h13"/>`,
  ship: `<path fill="#bfe0f7" d="M0 0h120v80H0z"/><circle cx="92" cy="26" r="13" fill="${P.yellow}"/><g transform="translate(18 2) scale(.7)">${toys.boat.a}</g><path fill="${P.blue}" d="M0 58c9-6 16-6 24 0 8-6 16-6 24 0 8-6 16-6 24 0 8-6 16-6 24 0 8-6 16-6 24 0v22H0z"/><path fill="${P.orange}" d="M96 48h15v13H96z"/><path class="w" d="M103 48v13"/>`,
  tank: `<path fill="#e6d9f5" d="M0 0h120v80H0z"/><path fill="#b9a4d6" d="M0 66h120v14H0z"/><rect x="14" y="28" width="62" height="32" rx="16" fill="${P.green}"/><path fill="${INK}" d="M24 60h7v9h-7zM59 60h7v9h-7z"/><path class="w" d="M33 28v32M57 28v32"/><circle cx="45" cy="18" r="10" fill="#fff"/><path class="w" d="M45 18l6-5"/><path fill="#fff" d="M78 42c4-9 12-6 13-11 3-8 15-6 15 3 7 1 8 11 1 13-2 7-12 7-15 2-5 3-12 0-14-7z"/>`,
};

export const pencil = (colour) => `<path fill="#e8748a" d="M8 14a8 8 0 0 1 24 0v8H8z"/><path fill="#b7becb" d="M8 22h24v12H8z"/><path fill="${colour}" d="M8 34h24v112H8z"/><path fill="#f3d9ae" d="M8 146h24l-9 30h-6z"/><path fill="${colour}" d="M15 170h10l-5 16z"/><path class="w" d="M16 34v112M24 34v112"/>`;
const SKIN = '#f6c797', STRAW = '#f3c23c', WOOD = '#b9783f';
const hat = `<path fill="${STRAW}" d="M47 54C42 12 58 6 80 6s38 6 33 48z"/><path fill="${P.red}" d="M46 54c-1-6-1-10 0-15 22 6 46 6 68 0 1 5 1 9 0 15-22 7-46 7-68 0z"/><path fill="${STRAW}" d="M6 58c10-10 26-9 40-6 22 6 46 6 68 0 14-3 30-4 40 6-20 13-128 13-148 0z"/><path class="w" d="M58 20c3-5 8-8 14-9M90 12c7 2 11 6 13 11M24 58c8 3 14 4 22 5M136 58c-8 3-14 4-22 5"/>`;
const face = `<path fill="${INK}" d="M46 56L25 78l11-1-9 17 13-5-1 14 15-17 6-28zM114 56l21 22-11-1 9 17-13-5 1 14-15-17-6-28z"/><path fill="${SKIN}" d="M45 82c-9-3-9 14 2 13zM115 82c9-3 9 14-2 13zM44 58c-3 38 10 63 36 63s39-25 36-63z"/><path fill="${INK}" d="M44 60h72l-4 17-9-9-5 10-9-10-9 12-9-12-9 10-6-10-8 9z"/>`;
const hands = `<path fill="${SKIN}" d="M10 80c0-8 24-8 25 0l1 14c-2 9-26 9-27 0z"/><path class="w" d="M16 82v13M23 81v15M29 82v13"/>`; // the other one is the fist
const scar = `<path class="w" d="M99 97h8M101 95l1 4M104 95l1 4"/>`;
/** Luffy of One Piece, drawn for this page. The pupils are missing: they follow the visitor. */
export const luffy = {
  smile: `${face}<circle cx="67" cy="86" r="7.500" fill="#fff"/><circle cx="93" cy="86" r="7.500" fill="#fff"/><path fill="#fff" d="M55 98c13 6 37 6 50 0-3 23-47 23-50 0z"/><path class="w" d="M66 102v11M75 103v13M85 103v13M94 102v11"/>${scar}${hat}${hands}`,
  shout: `${face}<circle cx="66" cy="86" r="8.500" fill="#fff"/><circle cx="94" cy="86" r="8.500" fill="#fff"/><path fill="#8d2428" d="M56 98c14 5 34 5 48 0 1 28-49 28-48 0z"/><path fill="#ee8a8f" d="M69 115c5-6 17-6 22 0-5 5-17 5-22 0z"/>${scar}${hat}${hands}`,
};
export const fist = `<path fill="${SKIN}" d="M10 26C8 12 20 8 26 10c4-6 14-6 17-1 7-4 15 0 15 6 8 0 11 7 9 13 3 16-6 28-28 28C18 56 9 46 10 26z"/><path class="w" d="M26 10c-3 6-3 12-1 17M43 9c-3 6-3 13-1 18M58 15c-3 5-4 10-2 14M18 40c8-6 20-7 27-3 5 3 1 9-5 8"/>`;
/** Things that fall into the ship with the skills. */
export const loot = {
  hat: [160, 74, hat],
  meat: [120, 80, `<path fill="#fff" d="M4 34c0-8 10-9 12-3l12 5v12l-12 5c-2 6-12 5-12-3-3-4-3-12 0-16zM116 34c0-8-10-9-12-3l-12 5v12l12 5c2 6 12 5 12-3 3-4 3-12 0-16z"/><path fill="#b5542c" d="M24 42c0-24 16-36 36-36s36 12 36 36-16 34-36 34-36-10-36-34z"/><path fill="#dd8550" d="M38 24c8-9 24-11 33-5-10 0-24 4-31 12z"/><path class="w" d="M82 26c5 8 6 20 2 30"/>`],
  ball: [68, 68, `<g transform="translate(-26 -24)">${toys.ball.a}</g>`],
  orange: [80, 84, `<path fill="${P.green}" d="M42 14c6-12 20-12 26-6-6 9-16 11-26 8z"/><circle cx="40" cy="48" r="33" fill="${P.orange}"/><path class="w" d="M40 16v-8M24 40l1 1M52 60l1 1M34 66l1 1M56 38l1 1"/>`],
};
for (const [n, c] of Object.entries(P)) loot[`coin-${n}`] = [100, 100, `<circle cx="50" cy="50" r="47" fill="${c}"/><circle cx="50" cy="50" r="37" fill="#fff"/>`];
export const ship = `<path fill="${WOOD}" d="M88 24h7v124h-7z"/><path fill="${P.red}" d="M95 6c12 5 18-3 30 2v18c-12-5-18 3-30-2z"/><path fill="#fff" d="M40 40c30-9 72-9 102 0 9 26 9 52 0 78-30-9-72-9-102 0 9-26 9-52 0-78z"/><g transform="translate(61 55) scale(1.550)"><path fill="${P.red}" d="M2 3h30l6 6-6 12H22l12 12H22L5 15h21l3-6H7zM2 20l8 8-3 5H0z"/></g><path fill="${WOOD}" d="M6 128c24 10 46 16 86 16s70-8 92-24c-2 32-16 58-34 66H46C24 178 10 156 6 128z"/><path fill="${P.yellow}" d="M12 146c50 14 114 13 162-6l-4 11c-46 16-106 17-154 6z"/><circle cx="62" cy="168" r="7" fill="${INK}"/><circle cx="92" cy="170" r="7" fill="${INK}"/><circle cx="122" cy="167" r="7" fill="${INK}"/>`;
export const sun = `<path fill="#ffb13d" d="M10 122A110 110 0 0 1 230 122z"/><path class="c" stroke="${P.red}" stroke-width="5" d="M40 122a80 80 0 0 1 160 0"/>`;
/** Sea and planks are longer than their pictures, so that they repeat without an edge. */
const wave = Array.from({ length: 12 }, (_, i) => `Q${i * 80 - 40} 34 ${i * 80} 12`).join(' ');
export const sea = `<path fill="${P.blue}" d="M-80 12 ${wave} V140H-80z"/><path class="c" stroke="#a9cbf5" stroke-width="3" d="M40 52q20 9 40 0M260 66q20 9 40 0M470 48q20 9 40 0M680 64q20 9 40 0"/>`;
export const planks = `<path fill="${WOOD}" d="M-20 6h840v70H-20z"/><path class="w" d="M-20 28h840M-20 52h840M90 6v22M330 6v22M610 6v22M210 28v24M480 28v24M740 28v24M60 52v24M400 52v24M650 52v24"/>`;
/** Letter, pencil, width. */
export const LETTERS = [['R', 'red', 67], ['Y', 'orange', 70], ['V', 'green', 72], ['E', 'blue', 57], ['X', 'violet', 72]];
