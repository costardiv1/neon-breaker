// Worlds (city districts): each brings ONE new mechanic. Mechanics no longer
// pile up: a stage uses its district's mechanic plus the older ones it picks
// (`also`, or its own field pieces: wells, portals, bars, V, B). The first district
// has none: it only teaches the basics.
// Each district has its own music and border-light style, a list of stages and
// a boss that guards the frontier to the next.
// Rows: 9 columns. '.' empty, '1'..'4' hits needed, '?' a ? brick (1 hit, a random capsule inside;
// a stage with none gets them in random places), 'X' wall, 'E' explosive,
// 'V' infected (CONTÁGIO), 'B' shielded underneath (BLINDAGEM), 'L' leak (VAZAMENTO);
// shapes: '/' '\' triangles hanging, ']' '[' triangles standing (a roof); the explosive 'E' is a hexagon and the virus 'V' a diamond (see Game.makeBrick).
// Every district has 4 stages and a boss.

export const MECHS = {
  slide:    { name: 'DESLIZE',   text: 'As fileiras deslizam de um lado para o outro.' },
  gravity:  { name: 'GRAVIDADE', text: 'Núcleos puxam e curvam o disco.' },
  walls:    { name: 'MURALHA',   text: 'Blocos riscados não quebram.' },
  portals:  { name: 'PORTAIS',   text: 'Entra num portal, sai pelo outro.' },
  blast:    { name: 'REAÇÃO',    text: 'Hexágonos explodem os vizinhos.' },
  phase:    { name: 'FASE',      text: 'O disco atravessa os blocos tracejados.' },
  descent:  { name: 'PRESSÃO',   text: 'Os blocos descem. Não deixe tocarem a linha.' },
  viral:    { name: 'CONTÁGIO',  text: 'O losango com vírus espalha losangos em volta. Quebre ele primeiro.' },
  censor:   { name: 'VAZAMENTO', text: 'Tarjas rebatem o disco. Acerte a gota para derrubá-las.' },
  armor:    { name: 'BLINDAGEM', text: 'A placa protege por baixo. Acerte por cima ou pelo lado.' },
  update:   { name: 'ATUALIZAÇÃO', text: 'A cada 15 s O SISTEMA troca a mecânica da fase. A barra no topo mostra qual vem.' },
};

export const WORLDS = [
  {
    name: 'SUBÚRBIO', mech: null, music: 'w1', bossMusic: 'boss1', border: 'flow',
    boss: { type: 'sentinel', name: 'SENTINELA',
      text: 'Acerte o núcleo quando a íris abrir.' },
    stages: [
      // written out in full (art: no grown rows): one row more than the grown version had
      { name: 'QUINTAL', art: true, rows: [
        '..22222..',
        '.1111111.',
        '.1111111.',
        '.1111111.',
        '.1111111.',
        '../111\\..',
      ] },
      // drawn by Vinícius in the CRIADOR DE FASES (0.21.1, in place of RUA DE TERRA)
      { name: 'CASA', art: true, rows: [
        '32..][...',
        '22.]11[..',
        '1.]1111[.',
        'X]111111[',
        '1.111111.',
        '1.121221.',
        '1.121221.',
        '1.121111.',
        '111111111',
      ] },
      { name: 'LAJE', rows: [
        '...222...',
        '..11111..',
        '211111112',
        '1..1.1..1',
        '/..1.1..\\',
      ] },
      { name: 'PONTO FINAL', rows: [
        '2.2.2.2.2',
        '.1111111.',
        '..22222..',
        '.1111111.',
        '/.1.1.1.\\',
      ] },
    ],
  },
  {
    name: 'LAN HOUSE', mech: 'slide', music: 'w2', bossMusic: 'boss2', border: 'beat',
    boss: { type: 'singularity', name: 'SINGULARIDADE',
      text: 'Acerte o núcleo pela abertura do anel.' },
    stages: [
      { name: 'HORA AVULSA', art: true, rows: [   // the front rows: strong bricks only at the ends
        '..33333..',
        '.2222222.',
        '111111111',
        '..1111...',
        '111111111',
        '.2111112.',
        '..21112..',
      ] },
      { name: 'PING ALTO', rows: [
        '222222222',
        '.11111...',
        '.../111\\.',
        '/.1.1.1.\\',
      ] },
      { name: 'ÚLTIMA PARTIDA', rows: [
        '.3.3.3.3.',
        '222222222',
        '..2.2.2..',
        '/1111111\\',
        '../111\\..',
      ] },
      { name: 'CORUJÃO', rows: [
        '/3.222.3\\',
        '.2222222.',
        '111111111',
        '/1111111\\',
      ] },
    ],
  },
  {
    // Working for the corporation: the pressure never stops.
    name: 'HORA EXTRA', mech: 'descent', music: 'w3', bossMusic: 'boss3', border: 'scan',
    boss: { type: 'supervisor', name: 'O SUPERVISOR',
      text: 'Acerte o olho quando ele abrir.' },
    stages: [
      { name: 'EXPEDIENTE', also: ['slide'], rows: [
        ']2.222.2[',
        '11.111.11',
        '22.222.22',
        '/1.111.1\\',
      ] },
      { name: 'META DO TRIMESTRE', rows: [
        '.......]3',
        '......]33',
        '.....2222',
        '...222222',
        '.11111111',
        './222222\\',
      ] },
      { name: 'CORTE DE GASTOS', rows: [
        'X]22222[X',
        '.1111111.',
        'X.222222X',
        './11111\\.',
      ] },
      { name: 'BANCO DE HORAS', also: ['slide'], rows: [
        '3X33333X3',
        '222222222',
        '/1111111\\',
        '/.1.1.1.\\',
      ] },
    ],
  },
  // The rest of the story, still being built. Read the names in order.
  {
    // Nights spent coding the game, after the overtime.
    name: 'MADRUGADA', mech: 'phase', music: 'w4', bossMusic: 'boss4', border: 'beat',
    boss: { type: 'clock', name: 'O RELÓGIO DE PONTO',
      text: 'Passe entre os ponteiros e acerte o centro.' },
    stages: [
      { name: 'INSÔNIA', rows: [
        './22222\\.',
        '.1111111.',
        '222222222',
        './11111\\.',
      ] },
      { name: 'TELA ACESA', also: ['slide'], rows: [
        '3.3.3.3.3',
        '111111111',
        '.2222222.',
        '/1111111\\',
        './2...2\\.',
      ] },
      { name: 'TRÊS DA MANHÃ', also: ['descent'], rows: [
        'X2222222X',
        '.1111111.',
        '/.33333.\\',
        '.1111111.',
        './22.22\\.',
      ] },
      { name: 'CAFÉ FRIO', rows: [
        '.3333333.',
        '2/22222\\2',
        '111111111',
        'X.22222.X',
        './11111\\.',
      ] },
    ],
  },
  {
    // The game takes shape: everything connects.
    name: 'CÓDIGO-FONTE', mech: 'portals', music: 'w5', bossMusic: 'boss5', border: 'flow',
    boss: { type: 'patent', name: 'A PATENTE',
      text: 'Acerte a fechadura quando ela abrir.' },
    stages: [
      { name: 'HELLO WORLD', also: ['slide'], portals: [[0.14, 0.4, 0.86, 0.4]], rows: [
        '.]22222[.',
        '.1111111.',
        '22E222E22',
        '/1111111\\',
      ] },
      { name: 'GOTO', portals: [[0.12, 0.6, 0.88, 0.12], [0.88, 0.6, 0.12, 0.12]], rows: [
        '333.E.333',
        '111111111',
        '/22222.2\\',
        '/1111111\\',
      ] },
      { name: 'COMMIT', also: ['descent'], portals: [[0.5, 0.62, 0.5, 0.1]], rows: [
        '2E22E22E2',
        './11111\\.',
        'X.33333.X',
        '.1111111.',
        './2E2E2\\.',
      ] },
      { name: 'DEPLOY', portals: [[0.2, 0.5, 0.8, 0.5]], rows: [
        'E3333333E',
        './22222\\.',
        'X.11111.X',
        '.2222222.',
        './1E1E1\\.',
      ] },
    ],
  },
  {
    // The game gets out: one share, then a thousand.
    name: 'VIRAL', mech: 'viral', music: 'w6', bossMusic: 'boss6', border: 'beat',
    boss: { type: 'algorithm', name: 'O ALGORITMO',
      text: 'Passe entre os satélites e acerte o núcleo.' },
    stages: [
      { name: 'PRIMEIRO SHARE', also: ['slide'], rows: [
        '..]222[..',
        '.1111111.',
        '.E..V..E.',
        '/1111111\\',
      ] },
      { name: 'CORRENTE', portals: [[0.14, 0.45, 0.86, 0.45]], rows: [
        'V.......V',
        './22222\\.',
        '..11111..',
        '/2222222\\',
        '....V....',
      ] },
      { name: 'TRENDING', also: ['slide'], rows: [
        '3.3.V.3.3',
        './22222\\.',
        'V.......V',
        '/1111111\\',
        '.E2...2E.',
      ] },
      { name: 'MIL CÓPIAS', also: ['descent'], rows: [
        'X..V.V..X',
        '.2222222.',
        '.V.....V.',
        '/1111111\\',
        '...E.E...',
      ] },
    ],
  },
  {
    // The system answers: the game is taken down, piece by piece.
    name: 'CENSURA', mech: 'censor', music: 'w7', bossMusic: 'boss7', border: 'scan',
    boss: { type: 'censor', name: 'O CENSOR',
      text: 'Acerte a lente quando a tarja abrir.' },
    stages: [
      { name: 'FORA DO AR', also: ['slide'], bars: 1, rows: [
        '/2222222\\',
        '.1111111.',
        '222222222',
        '/111L111\\',
      ] },
      { name: 'TARJA PRETA', bars: 2, rows: [
        '3.33333.3',
        '111111111',
        '/2212122\\',
        '/1111111\\',
        '..2.L.2..',
      ] },
      { name: 'DENÚNCIA', bars: 1, portals: [[0.12, 0.55, 0.88, 0.12]], rows: [
        'X]33333[X',
        './22222\\.',
        '..11111..',
        '.2222222.',
        'L.1E1E1\\.',
      ] },
      { name: 'ESPELHO', bars: 2, rows: [
        '33.333.33',
        '2V22222V2',
        './11111\\.',
        'X.22L22.X',
        '.1111111.',
        './22.22\\.',
      ] },
    ],
  },
  {
    // Not alone anymore: code arrives from everywhere, and the system armors up.
    name: 'RESISTÊNCIA', mech: 'armor', music: 'w8', bossMusic: 'boss8', border: 'flow',
    boss: { type: 'armored', name: 'O BLINDADO',
      text: 'O escudo segue o disco. Acerte pelo lado aberto.' },
    stages: [
      { name: 'MUTIRÃO', also: ['descent'], rows: [
        '..]222[..',
        '.BBBBBBB.',
        '/1111111\\',
        '..1...1..',
      ] },
      { name: 'RÁDIO PIRATA', also: ['slide'], rows: [
        '2.2.2.2.2',
        'BB.BBB.BB',
        '/2222222\\',
        'B.11111.B',
        '../.1.\\..',
      ] },
      { name: 'GARAGEM', rows: [
        '33322E333',
        '.BBB.BBB.',
        './22222\\.',
        '..V...V..',
        '/BB...BB\\',
      ] },
      { name: 'PONTO DE ENCONTRO', bars: 1, rows: [
        '3B3B3B3B3',
        './2EEE2\\.',
        'B.2E2E2.B',
        '/1111111\\',
        'BB..L..BB',
      ] },
    ],
  },
  {
    // The golden tower at the end of the street, where O SISTEMA lives.
    name: 'TORRE AURUM', mech: 'gravity', music: 'w9', bossMusic: 'boss9', border: 'scan',
    boss: { type: 'council', name: 'O CONSELHO',
      text: 'Três cadeiras, um dono. Acerte a da coroa.' },
    stages: [
      { name: 'SAGUÃO', wells: [[0.5, 0.42]], rows: [
        '.3333333.',
        '222222222',
        './11111\\.',
        '/.11111.\\',
      ] },
      { name: 'ELEVADOR', also: ['slide'], wells: [[0.28, 0.36], [0.72, 0.55]], rows: [
        '33.333.33',
        '.BBBBBBB.',
        '/2222222\\',
        '.1.1.1.1.',
        './2...2\\.',
      ] },
      { name: 'ANDAR 99', wells: [[0.5, 0.4]], orbit: true, portals: [[0.12, 0.7, 0.88, 0.7]], rows: [
        'X3333333X',
        './22222\\.',
        '..11111..',
        '/2222222\\',
        '...E.E...',
      ] },
      { name: 'COBERTURA', wells: [[0.3, 0.5], [0.7, 0.5]], rows: [
        '4.33333.4',
        '.BBBBBBB.',
        '3V22E22V3',
        './11111\\.',
        'X.2E2E2.X',
        './1...1\\.',
      ] },
    ],
  },
  {
    // The top of the tower: the system itself, which keeps updating the rules.
    name: 'O SISTEMA', final: true, mech: 'update', music: 'w10', bossMusic: 'boss10', border: 'scan',
    boss: { type: 'system', name: 'O ACIONISTA',
      text: 'O dono de tudo, atrás da mesa. Quando ele se inclina para falar, acerte a boca; as promessas e os murros na mesa viram velas de gráfico que caem como blocos.' },
    stages: [
      { name: 'FIREWALL', pool: ['portals', 'gravity', 'slide'], rows: [
        'X4444444X',
        '.3333333.',
        '222222222',
        '/1111111\\',
        '../.1.\\..',
      ] },
      { name: 'BACKUP', pool: ['phase', 'armor', 'viral'], rows: [
        '333333333',
        '2.2E2E2.2',
        '222222222',
        '/1111111\\',
        '/.1.1.1.\\',
      ] },
      { name: 'KERNEL', pool: ['censor', 'gravity', 'armor', 'portals'], rows: [
        '/4E444E4\\',
        '.3333333.',
        'X2E222E2X',
        '.2222222.',
        './11111\\.',
      ] },
      { name: 'ROOT', pool: ['slide', 'gravity', 'phase', 'descent', 'portals'], rows: [
        '4.44444.4',
        '.3333333.',
        '3.2E2E2.3',
        '/2222222\\',
        '.1111111.',
        '/221E122\\',
      ] },
    ],
  },
];

// Bonus stages: side streets on the map, in chapters 2, 5 and 8. They open
// after the chapter's 2nd stage and are a coin rain (see Game.rainBrick): a
// shield under the platform keeps the discs in, the bricks drop coins (more
// with the combo) and the field refills until the 30 s run out. No chapter
// mechanic, no capsules and no perks, but a twist of their own.
export const BONUS = [
  { w: 1, after: 1, kind: 'missiles', name: 'LAG', demo: 'cap:missile', slide: [0, 2],
    text: 'Chuva de moedas! Um escudo segura o disco e um míssil sai da plataforma a cada 3 s. Quebre blocos sem deixar o disco tocar o escudo para subir o combo e pegue as moedas com a plataforma. São 30 s.',
    rows: [
      '.1.1.1.1.',
      '111111111',
      '..22222..',
      '111111111',
    ] },
  { w: 4, after: 1, kind: 'fork', name: 'FORK BOMB', demo: 'cap:multi', slide: [1, 3],
    text: 'Chuva de moedas! Um escudo segura o disco e cada bloco quebrado solta mais um disco (até 8). Quebre blocos sem deixar o disco tocar o escudo para subir o combo e pegue as moedas com a plataforma. São 30 s.',
    rows: [
      '1.1.1.1.1',
      '222222222',
      '.1.1.1.1.',
      '111111111',
    ] },
  { w: 7, after: 1, kind: 'pierce', name: 'BARRICADA', demo: 'cap:pierce', slide: [1, 3],
    text: 'Chuva de moedas! Um escudo segura o disco, que fica com PERFURAR a fase inteira e atravessa os blocos. Quebre blocos sem deixar o disco tocar o escudo para subir o combo e pegue as moedas com a plataforma. São 30 s.',
    rows: [
      '.1111111.',
      '111111111',
      '..11111..',
      '111111111',
    ] },
];
export const bonusIndex = (b) => worldStart(b.w) + b.after;   // the stage it opens after
export function getBonus(b) {
  return { w: b.w, s: -1, world: WORLDS[b.w], mech: null, mechs: [], rows: b.rows, name: b.name, bonus: b };
}

// Stages per world = its stages + the boss.
export const worldCount = (w) => WORLDS[w].stages.length + 1;
export function worldStart(w) {
  let n = 0;
  for (let k = 0; k < w; k++) n += worldCount(k);
  return n;
}
export const TOTAL_STAGES = worldStart(WORLDS.length);

// Stage index -> { w, s }.
function locate(i) {
  let w = 0;
  while (w < WORLDS.length - 1 && i >= worldStart(w + 1)) w++;
  return { w, s: i - worldStart(w) };
}

export function stageLabel(i) {
  const { w, s } = locate(i);
  return `${w + 1}-${s + 1}`;
}

// Every district mechanic up to world w (bosses still use all of them).
function worldMechs(w) {
  return WORLDS.slice(0, w + 1).map((x) => x.mech).filter(Boolean);
}

// Mechanics a stage uses: the district's own, the older ones it picks and the
// ones its field pieces bring.
function stageMechs(world, st) {
  const own = st.mech === undefined ? world.mech : st.mech;
  if (!own) return [];
  const m = new Set([own, ...(st.also || [])]);
  if (st.wells) m.add('gravity');
  if (st.portals) m.add('portals');
  if (st.bars) m.add('censor');
  for (const k of st.pool || []) m.add(k);   // ATUALIZAÇÃO: the mechanics it swaps in
  const rows = (st.rows || []).join('');
  if (rows.includes('V')) m.add('viral');
  if (rows.includes('B')) m.add('armor');
  return [...m];
}

// Mechanics that show up in world w, oldest first (for the map).
const ORDER = WORLDS.map((x) => x.mech).filter(Boolean);
export function districtMechs(w) {
  const wd = WORLDS[w];
  const m = new Set(wd.mech ? [wd.mech] : []);
  for (const st of wd.stages) for (const k of stageMechs(wd, st)) m.add(k);
  return [...m].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
}

// More bricks: every stage grows up to 3 rows (8 at most), mirrored from its own pattern
// below the last row. The new rows are plain bricks of up to 2 hits (no virus, no leak).
// From chapter 4 on (not with PRESSÃO, where the wall comes down) a stage grows one row more and
// the single holes of the new rows are filled. In chapter 1 the new rows are all 1 hit.
const EXTRA_ROWS = 3, MAX_ROWS = 8;
function growRows(rows, full = false, soft = false) {
  const out = rows.slice(), n = rows.length, extra = EXTRA_ROWS + (full ? 1 : 0), max = MAX_ROWS + (full ? 1 : 0);
  for (let k = 0; k < extra && out.length < max && n - 2 - k >= 0; k++) {
    // mirrored: a hanging triangle comes back standing and the other way round
    let r = rows[n - 2 - k].replace(/[VL?]/g, '1').replace(/[34]/g, '2').replace(/[\/\\\]\[]/g, (ch) => ({ '/': ']', '\\': '[', ']': '/', '[': '\\' })[ch]);
    if (soft) r = r.replace(/2/g, '1');
    if (full) r = r.replace(/(?<=[1-4BE])\.(?=[1-4BE])/g, '1');
    out.push(r);
  }
  return out;
}
export function getStage(i) {
  const { w, s } = locate(i);
  const world = WORLDS[w];
  const all = worldMechs(w);
  if (s === worldCount(w) - 1) return { w, s, world, mech: world.mech, mechs: all, boss: world.boss, rows: [] };
  const st = world.stages[s];
  const mech = st.mech === undefined ? world.mech : st.mech;
  const mechs = stageMechs(world, st);
  return { w, s, world, mech, mechs, rows: st.art ? st.rows : growRows(st.rows, w >= 3 && !mechs.includes('descent'), w === 0), wells: st.wells, orbit: st.orbit, portals: st.portals, bars: st.bars, beams: st.beams, pool: st.pool, name: st.name };
}
// the shaped bricks a stage uses (their intro cards)
export const SHAPE_CH = { '/': 'tri', '\\': 'tri', '[': 'tri', ']': 'tri' };
export function stageShapes(rows) {
  const s = new Set();
  for (const r of rows || []) for (const ch of r) if (SHAPE_CH[ch]) s.add(SHAPE_CH[ch]);
  return [...s];
}

// ---------- secret stages ----------
// One per chapter, behind a gate on the map that opens with SECRET_NEED of the chapter's 15
// stars (see the stars in main.js). Each takes the chapter's mechanic to the extreme.
export const SECRET_NEED = 12;
export const SECRETS = [
  { name: 'MURO ALTO', rows: ['444444444', '3.3.3.3.3', '333333333', '212121212', '222222222', '1.1.1.1.1', '111111111'] },
  { name: 'LAG TOTAL', also: ['phase'], rows: ['333333333', '.2222222.', '222222222', '.1111111.', '111111111', '.1111111.', '2.2.2.2.2'] },
  { name: 'VIRADA DE TURNO', also: ['slide'], rows: ['444444444', 'X3333333X', '333333333', '.2222222.', '222222222', '111111111'] },
  { name: 'SONÂMBULO', also: ['slide'], rows: ['/3333333\\', '222222222', '222222222', '222222222', '111111111', '111111111', '1.1.1.1.1'] },
  { name: 'ESPAGUETE', portals: [[0.12, 0.3, 0.88, 0.7], [0.88, 0.3, 0.12, 0.7], [0.5, 0.15, 0.5, 0.85]], rows: ['3E33333E3', '222222222', 'E.22E22.E', '.1111111.', '111111111'] },
  { name: 'PANDEMIA', also: ['slide'], rows: ['V.V.V.V.V', '222222222', '.V.....V.', '111111111', '..V...V..', '1E11111E1'] },
  { name: 'APAGÃO GERAL', bars: 3, rows: ['3333L3333', '222222222', '.2222222.', '222222222', 'L.11111.L', '111111111'] },
  { name: 'LINHA DE FRENTE', also: ['descent'], rows: ['BBBBBBBBB', '3B3B3B3B3', 'BBBBBBBBB', '.2222222.', 'B22BBB22B', '111111111'] },
  { name: 'BURACO NEGRO', wells: [[0.25, 0.4], [0.75, 0.4], [0.5, 0.75]], orbit: true, rows: ['4.44444.4', '3333E3333', '.2222222.', '2E22222E2', '111111111'] },
  { name: 'TELA AZUL', pool: ['slide', 'phase', 'portals', 'gravity', 'armor', 'viral', 'descent'], rows: ['X4444444X', '4E44444E4', '333E3E333', '/2222222\\', 'BBBBBBBBB', '111111111'] },
];
// CRIADOR DE FASES (editor.html): a stage drawn by hand, played on its own
// c = { w, name, rows, mechs: [...] } (the bricks V, B, E, X, L bring their mechanic by themselves)
export function customStage(c) {
  const w = Math.max(0, Math.min(WORLDS.length - 1, c.w | 0)), world = WORLDS[w];
  const rows = (c.rows || []).map((r) => (r + '.........').slice(0, 9));
  const m = new Set(c.mechs || []), all = rows.join('');
  if (all.includes('V')) m.add('viral');
  if (all.includes('B')) m.add('armor');
  if (all.includes('X')) m.add('walls');
  if (all.includes('E')) m.add('blast');
  if (all.includes('L')) m.add('censor');
  const mechs = [...m];
  return { w, s: -4, world, mech: mechs[0] || null, mechs, rows, name: c.name || 'MINHA FASE', custom: true,
    wells: m.has('gravity') ? [[0.5, 0.45]] : undefined, portals: m.has('portals') ? [[0.14, 0.5, 0.86, 0.5]] : undefined,
    bars: m.has('censor') ? 2 : undefined };
}

export function getSecret(w) {
  const world = WORLDS[w], st = SECRETS[w];
  const mechs = stageMechs(world.mech ? world : { mech: 'slide' }, { ...st, mech: world.mech || undefined });
  return { w, s: -2, world, mech: world.mech, mechs: world.mech ? mechs : [], rows: st.rows, wells: st.wells, orbit: st.orbit, portals: st.portals, bars: st.bars, pool: st.pool, name: st.name, secret: true };
}

// ---------- MODO PESADELO ----------
// After the ending: the same 50 stages, each with one more mechanic (two in the first chapter),
// every brick one hit stronger and the bosses already in fury (see Game.loadLevel).
const NIGHT_EXTRA = ['slide', 'phase', 'portals', 'gravity'];
export function nightmareStage(st, index) {
  if (st.boss) return { ...st, nightmare: true };
  const pick = NIGHT_EXTRA.filter((m) => !st.mechs.includes(m));
  const n = st.mechs.length ? 1 : 2, add = [];
  for (let k = 0; k < n && pick.length; k++) add.push(pick.splice((index * 7 + k * 3) % pick.length, 1)[0]);
  const out = { ...st, nightmare: true, mechs: [...st.mechs, ...add], mech: st.mech || add[0] };
  if (add.includes('portals') && !st.portals) out.portals = [[0.14, 0.5, 0.86, 0.5]];
  if (add.includes('gravity') && !st.wells) out.wells = [[0.5, 0.45]];
  out.rows = st.rows.map((r) => r.replace(/[1-3]/g, (d) => String(+d + 1)));
  return out;
}

// ---------- DESAFIO DO DIA ----------
// A stage made from the date: the same for everyone on that day.
export function dayKey(d = new Date()) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
// The stage is built from scratch from the date (nothing is stored): the field is split in two
// or three bands, each drawn with a shape (pyramid, columns, checkerboard, frame, waves...), the
// left half is mirrored, the hits fade from the top down, and the special bricks go where they
// make sense: triangles on the outer corners, hexagons inside the wall, the virus in the middle.
const DAILY_SHAPES = [
  (r, c, n) => true,                                        // full
  (r, c, n) => c >= 4 - Math.floor(((r + 1) * 5) / n),      // pyramid
  (r, c, n) => c >= Math.floor((r * 5) / n),                // upside-down pyramid
  (r, c) => c % 2 === 0,                                    // columns
  (r, c) => (r + c) % 2 === 0,                              // checkerboard
  (r, c, n) => r === 0 || r === n - 1 || c === 0 || (c === 4 && r === n >> 1),   // frame with a core
  (r, c) => (c + r) % 4 !== 3,                              // diagonal stripes
  (r, c) => Math.abs(((c + r) % 6) - 3) > 0,                // waves
  (r, c) => r % 2 === 0 || c === 0 || c === 4,              // ladders
  (r, c, n) => c !== 2 && c !== 3,                          // three towers
];
export function dailyStage(key) {
  let s = key >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let k = 0; k < 4; k++) rnd();   // dates next to each other start far apart
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const w = 3 + Math.floor(rnd() * 7), world = WORLDS[w];
  const pool = ['slide', 'phase', 'portals', 'gravity', 'descent', 'viral'], mechs = [];
  while (mechs.length < 2) { const m = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; if (!(m === 'descent' && mechs.includes('slide'))) mechs.push(m); }
  // the bands
  const n = 6 + Math.floor(rnd() * 3), half = [];
  let r0 = 0;
  while (r0 < n) {
    const h = Math.min(n - r0, 2 + Math.floor(rnd() * 3)), f = pick(DAILY_SHAPES), gap = rnd() < 0.35;
    for (let r = 0; r < h; r++) half.push([0, 1, 2, 3, 4].map((c) => (f(r, c, h) ? '1' : '.')));
    r0 += h;
    if (gap && r0 < n - 1) { half.push(['.', '.', '.', '.', '.']); r0++; }   // an empty lane between bands
  }
  while (half.length > n) half.pop();
  const at = (r, c) => (half[r] && half[r][c]) || '.';
  // hits: strongest on top, fading down
  const top = 3 + Math.floor(rnd() * 2);
  half.forEach((row, r) => row.forEach((ch, c) => {
    if (ch !== '.') row[c] = String(Math.max(1, Math.min(4, Math.round(top - (r * (top - 1)) / (n - 1) + (rnd() < 0.2 ? 1 : 0)))));
  }));
  // special bricks
  const cells = [];
  half.forEach((row, r) => row.forEach((ch, c) => { if (ch !== '.') cells.push([r, c]); }));
  const full = (r, c) => at(r, c) !== '.';
  for (const [r, c] of cells) {   // triangles: a brick on an outer corner (nothing beside it outside, nothing below)
    if (c < 4 && !full(r, c - 1) && !full(r + 1, c) && full(r, c + 1) && rnd() < 0.5) half[r][c] = '/';
  }
  const inner = cells.filter(([r, c]) => half[r][c] !== '/' && full(r - 1, c) && full(r, c - 1) && full(r, c + 1));
  for (let k = 0, m = 1 + Math.floor(rnd() * 3); k < m && inner.length; k++) { const [r, c] = inner.splice(Math.floor(rnd() * inner.length), 1)[0]; half[r][c] = 'E'; }
  if (mechs.includes('viral')) {
    const mid = cells.filter(([r, c]) => c >= 2 && /[1-4]/.test(half[r][c]));
    for (let k = 0; k < 2 && mid.length; k++) { const [r, c] = mid.splice(Math.floor(rnd() * mid.length), 1)[0]; half[r][c] = 'V'; }
  }
  let rows = half.map((h) => h.join('') + h.slice(0, 4).reverse().map((ch) => (ch === '/' ? '\\' : ch)).join(''));
  if (rows.join('').replace(/\./g, '').length < 24) rows = ['333333333', '222222222', '.2222222.', '111111111', '/1111111\\', '..11111..'];   // too empty: a plain wall
  const st = { w, s: -3, world, mech: mechs[0], mechs, rows, name: 'DESAFIO DO DIA', daily: key };
  if (mechs.includes('portals')) st.portals = [[0.14, 0.45, 0.86, 0.45]];
  if (mechs.includes('gravity')) st.wells = [[0.3 + rnd() * 0.4, 0.45]];
  return st;
}
