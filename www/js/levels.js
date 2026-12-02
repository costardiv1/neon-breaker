// Worlds (city districts): each brings ONE new mechanic. Mechanics no longer
// pile up: a stage uses its district's mechanic plus the older ones it picks
// (`also`, or its own field pieces: wells, portals, bars, V, B). The first district
// has none: it only teaches the basics.
// Each district has its own music and border-light style, a list of stages and
// a boss that guards the frontier to the next.
// Rows: 9 columns. '.' empty, '1'..'4' hits needed, '?' a ? brick (1 hit, a random capsule inside;
// a stage with none gets them in random places), 'X' wall, 'E' explosive,
// 'V' infected (CONTÁGIO), 'B' shielded underneath (BLINDAGEM), 'L' leak (VAZAMENTO);
// shapes: 'h' half brick, '=.' a bar over two cells, '/' '\' triangles hanging, ']' '[' triangles standing (a roof), 'o' a pin, 'd' a diamond, 'H' a hexagon (see Game.makeBrick).
// Every district has 4 stages and a boss.

export const MECHS = {
  slide:    { name: 'DESLIZE',   text: 'As fileiras deslizam de um lado para o outro.' },
  gravity:  { name: 'GRAVIDADE', text: 'Núcleos puxam e curvam o disco.' },
  walls:    { name: 'MURALHA',   text: 'Blocos riscados não quebram.' },
  portals:  { name: 'PORTAIS',   text: 'Entra num portal, sai pelo outro.' },
  blast:    { name: 'REAÇÃO',    text: 'Blocos com X explodem os vizinhos.' },
  phase:    { name: 'FASE',      text: 'O disco atravessa os blocos tracejados.' },
  descent:  { name: 'PRESSÃO',   text: 'Os blocos descem. Não deixe tocarem a linha.' },
  viral:    { name: 'CONTÁGIO',  text: 'O vírus cria blocos em volta. Quebre ele primeiro.' },
  censor:   { name: 'VAZAMENTO', text: 'Tarjas rebatem o disco. Acerte a gota para derrubá-las.' },
  armor:    { name: 'BLINDAGEM', text: 'A placa protege por baixo. Acerte por cima ou pelo lado.' },
  update:   { name: 'ATUALIZAÇÃO', text: 'A cada 15 s O SISTEMA troca a mecânica da fase. A barra no topo mostra qual vem.' },
};

export const WORLDS = [
  {
    name: 'SUBÚRBIO', mech: null, music: 'w1', bossMusic: 'boss1', border: 'flow',
    boss: { type: 'sentinel', name: 'SENTINELA',
      text: 'Acerte o núcleo quando a íris abrir.' },
    // drawn stages (art: they don't grow extra rows): almost every brick breaks with one hit
    stages: [
      { name: 'KITNET', art: true, rows: [   // roof, two windows, the door and the sun
        '...]?[.o.',
        '..]121[..',
        '.]11?11[.',
        '.1d111d1.',
        '.?11111?.',
        '.11?.?11.',
      ] },
      { name: 'GATO', art: true, rows: [   // pointed ears, diamond eyes, the pin nose, whiskers, a V smile and a round chin
        '.][...][.',
        '.1?212?1.',
        '.1d111d1.',
        'h11?o?11h',
        'h11[.]11h',
        '../1?1\\..',
      ] },
      { name: 'FOGUETE', art: true, rows: [   // the fire is explosive; the pins around are stars
        '....d....',
        'o..]?[...',
        '...121..o',
        '...1o1...',
        '.o.1?1...',
        '...111.o.',
        '...1?1...',
        '..]121[..',
        '.]?111?[.',
        '../EEE\\..',
        '....E....',
      ] },
      { name: 'PONTO FINAL', art: true, rows: [   // the bus: its sign, windows, headlights and wheels
        '...1?1...',
        '.1111111.',
        '1d1d1d1d1',
        '1?11?11?1',
        '211111112',
        '.o?1.1?o.',
      ] },
    ],
  },
  {
    name: 'LAN HOUSE', mech: 'slide', music: 'w2', bossMusic: 'boss2', border: 'beat',
    boss: { type: 'singularity', name: 'SINGULARIDADE',
      text: 'Acerte o núcleo pela abertura do anel.' },
    stages: [
      { name: 'HORA AVULSA', rows: [
        '..33333..',
        '.2222222.',
        '111111111',
        '..1111...',
      ] },
      { name: 'PING ALTO', rows: [
        '222222222',
        '.11111...',
        '...11111.',
        '2.h.h.h.2',
      ] },
      { name: 'ÚLTIMA PARTIDA', rows: [
        '.3.3.3.3.',
        '222222222',
        '..2.2.2..',
        '111111111',
        '..11111..',
      ] },
      { name: 'CORUJÃO', rows: [
        '33.222.33',
        '.2222222.',
        '11h111h11',
        '.1111111.',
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
        '222222222',
        '111111111',
        '.1.1.1.1.',
      ] },
      { name: 'META DO TRIMESTRE', rows: [
        '........3',
        '.......33',
        '.....2222',
        '...222222',
        '.11111111',
        '.=.=.=.=.',
      ] },
      { name: 'CORTE DE GASTOS', rows: [
        'X2222222X',
        '.1111111.',
        'X.=.=.=.X',
        '..11111..',
      ] },
      { name: 'BANCO DE HORAS', also: ['slide'], rows: [
        '3X33333X3',
        '222222222',
        '.1111111.',
        '1.1.1.1.1',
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
        '.1111111.',
      ] },
      { name: 'TELA ACESA', also: ['slide'], rows: [
        '3.3.3.3.3',
        '111111111',
        '.2222222.',
        '111111111',
        '..2...2..',
      ] },
      { name: 'TRÊS DA MANHÃ', also: ['descent'], rows: [
        'X2222222X',
        '.1111111.',
        '3.33333.3',
        '.1111111.',
        '..22.22..',
      ] },
      { name: 'CAFÉ FRIO', rows: [
        '.3333333.',
        '2/22222\\2',
        '111111111',
        'X.22222.X',
        '.1111111.',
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
        '.2222222.',
        '.1111111.',
        '22o222o22',
        '.1111111.',
      ] },
      { name: 'GOTO', portals: [[0.12, 0.6, 0.88, 0.12], [0.88, 0.6, 0.12, 0.12]], rows: [
        '333.o.333',
        '111111111',
        '.22222.2.',
        '111111111',
      ] },
      { name: 'COMMIT', also: ['descent'], portals: [[0.5, 0.62, 0.5, 0.1]], rows: [
        '2E22E22E2',
        '.1111111.',
        'X.33333.X',
        '.1111111.',
        '..2E2E2..',
      ] },
      { name: 'DEPLOY', portals: [[0.2, 0.5, 0.8, 0.5]], rows: [
        'E3333333E',
        '.2222222.',
        'X.11111.X',
        '.2222222.',
        '..1E1E1..',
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
        '..22222..',
        '.1111111.',
        '.o..V..o.',
        '.1111111.',
      ] },
      { name: 'CORRENTE', portals: [[0.14, 0.45, 0.86, 0.45]], rows: [
        'V.......V',
        '.2222222.',
        '..11111..',
        '.2222222.',
        '....V....',
      ] },
      { name: 'TRENDING', also: ['slide'], rows: [
        '3.3.V.3.3',
        '.2222222.',
        'V.......V',
        '.1111111.',
        '.o2...2o.',
      ] },
      { name: 'MIL CÓPIAS', also: ['descent'], rows: [
        'X..V.V..X',
        '.2222222.',
        '.V.....V.',
        '.1111111.',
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
        '222222222',
        '.1111111.',
        '222222222',
        '.111L111.',
      ] },
      { name: 'TARJA PRETA', bars: 2, rows: [
        '3.33333.3',
        '111111111',
        '/22h2h22\\',
        '111111111',
        '..2.L.2..',
      ] },
      { name: 'DENÚNCIA', bars: 1, portals: [[0.12, 0.55, 0.88, 0.12]], rows: [
        'X3333333X',
        '.2222222.',
        '..11111..',
        '.2222222.',
        'L.1E1E1..',
      ] },
      { name: 'ESPELHO', bars: 2, rows: [
        '33.333.33',
        '2d22222d2',
        '.1111111.',
        'X.22L22.X',
        '.1111111.',
        '..22.22..',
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
        '..22222..',
        '.BBBBBBB.',
        '.1111111.',
        '..1...1..',
      ] },
      { name: 'RÁDIO PIRATA', also: ['slide'], rows: [
        '2.2.2.2.2',
        'BB.BBB.BB',
        '.2222222.',
        'B.11111.B',
        '..1.1.1..',
      ] },
      { name: 'GARAGEM', rows: [
        '333=.o333',
        '.BBB.BBB.',
        '.2222222.',
        '..V...V..',
        '.BB...BB.',
      ] },
      { name: 'PONTO DE ENCONTRO', bars: 1, rows: [
        '3B3B3B3B3',
        '.22HHH22.',
        'B.2E2E2.B',
        '.1111111.',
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
        '.1111111.',
        '/.11111.\\',
      ] },
      { name: 'ELEVADOR', also: ['slide'], wells: [[0.28, 0.36], [0.72, 0.55]], rows: [
        '33.333.33',
        '.BBBBBBB.',
        '222222222',
        '.1.1.1.1.',
        '..2...2..',
      ] },
      { name: 'ANDAR 99', wells: [[0.5, 0.4]], orbit: true, portals: [[0.12, 0.7, 0.88, 0.7]], rows: [
        'X3333333X',
        '.2222222.',
        '..11111..',
        '.2222222.',
        '...E.E...',
      ] },
      { name: 'COBERTURA', wells: [[0.3, 0.5], [0.7, 0.5]], rows: [
        '4.33333.4',
        '.BBBBBBB.',
        '3d22H22d3',
        '.1111111.',
        'X.2E2E2.X',
        '..1...1..',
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
        '.1111111.',
        '..1.1.1..',
      ] },
      { name: 'BACKUP', pool: ['phase', 'armor', 'viral'], rows: [
        '333333333',
        '2.2E2E2.2',
        '222222222',
        '.1111111.',
        '1.1.1.1.1',
      ] },
      { name: 'KERNEL', pool: ['censor', 'gravity', 'armor', 'portals'], rows: [
        '44o444o44',
        '.3333333.',
        'X2E222E2X',
        '.2222222.',
        '..11111..',
      ] },
      { name: 'ROOT', pool: ['slide', 'gravity', 'phase', 'descent', 'portals'], rows: [
        '4.44444.4',
        '.3333333.',
        '3.2E2E2.3',
        '222222222',
        '.1111111.',
        '.=.1o1=..',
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
// the single holes of the new rows are filled.
const EXTRA_ROWS = 3, MAX_ROWS = 8;
function growRows(rows, full = false) {
  const out = rows.slice(), n = rows.length, extra = EXTRA_ROWS + (full ? 1 : 0), max = MAX_ROWS + (full ? 1 : 0);
  for (let k = 0; k < extra && out.length < max && n - 2 - k >= 0; k++) {
    let r = rows[n - 2 - k].replace(/[VL?]/g, '1').replace(/[34]/g, '2');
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
  return { w, s, world, mech, mechs, rows: st.art ? st.rows : growRows(st.rows, w >= 3 && !mechs.includes('descent')), wells: st.wells, orbit: st.orbit, portals: st.portals, bars: st.bars, beams: st.beams, pool: st.pool, name: st.name };
}
// the shaped bricks a stage uses (their intro cards)
export const SHAPE_CH = { h: 'half', '=': 'bar', '/': 'tri', '\\': 'tri', '[': 'tri', ']': 'tri', o: 'pin', d: 'dia', H: 'hex' };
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
  { name: 'MURO ALTO', rows: ['444444444', '3.3.3.3.3', '333333333', '2h2h2h2h2', '222222222', '1.1.1.1.1', '111111111'] },
  { name: 'LAG TOTAL', also: ['phase'], rows: ['333333333', '.2222222.', '222222222', '.1111111.', '111111111', '.1111111.', '2.2.2.2.2'] },
  { name: 'VIRADA DE TURNO', also: ['slide'], rows: ['444444444', 'X3333333X', '333333333', '.2222222.', '222222222', '1111h1111'] },
  { name: 'SONÂMBULO', also: ['slide'], rows: ['/3333333\\', '222222222', '222222222', '222222222', '111111111', '111111111', '1.1.1.1.1'] },
  { name: 'ESPAGUETE', portals: [[0.12, 0.3, 0.88, 0.7], [0.88, 0.3, 0.12, 0.7], [0.5, 0.15, 0.5, 0.85]], rows: ['3o33333o3', '222222222', 'E.22E22.E', '.1111111.', '111111111'] },
  { name: 'PANDEMIA', also: ['slide'], rows: ['V.V.V.V.V', '222222222', '.V.....V.', '111111111', '..V...V..', '1o11111o1'] },
  { name: 'APAGÃO GERAL', bars: 3, rows: ['3333L3333', '222222222', '.2222222.', '222222222', 'L.11111.L', '111111111'] },
  { name: 'LINHA DE FRENTE', also: ['descent'], rows: ['BBBBBBBBB', '3B3B3B3B3', 'BBBBBBBBB', '.2222222.', 'B=.BBB=.B', '111111111'] },
  { name: 'BURACO NEGRO', wells: [[0.25, 0.4], [0.75, 0.4], [0.5, 0.75]], orbit: true, rows: ['4.44444.4', '3333o3333', '.2222222.', '2E22222E2', '111111111'] },
  { name: 'TELA AZUL', pool: ['slide', 'phase', 'portals', 'gravity', 'armor', 'viral', 'descent'], rows: ['X4444444X', '4o44444o4', '333E3E333', '/2222222\\', 'BBBBBBBBB', '111111111'] },
];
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
export function dailyStage(key) {
  let s = key >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const w = 3 + Math.floor(rnd() * 7), world = WORLDS[w];
  const rows = [], n = 6 + Math.floor(rnd() * 3);
  for (let r = 0; r < n; r++) {
    const half = [];
    for (let c = 0; c < 5; c++) {
      const q = rnd();
      half.push(q < 0.18 ? '.' : q < 0.22 ? 'E' : q < 0.26 ? 'o' : q < 0.3 ? 'h' : String(1 + Math.floor(rnd() * (r < 2 ? 4 : 3))));
    }
    rows.push(half.join('') + half.slice(0, 4).reverse().join(''));
  }
  const pool = ['slide', 'phase', 'portals', 'gravity', 'descent'], mechs = [];
  while (mechs.length < 2) { const m = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; if (!(m === 'descent' && mechs.includes('slide'))) mechs.push(m); }
  const st = { w, s: -3, world, mech: mechs[0], mechs, rows, name: 'DESAFIO DO DIA', daily: key };
  if (mechs.includes('portals')) st.portals = [[0.14, 0.45, 0.86, 0.45]];
  if (mechs.includes('gravity')) st.wells = [[0.3 + rnd() * 0.4, 0.45]];
  return st;
}
