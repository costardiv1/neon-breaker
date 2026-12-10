// Builds painel.html: a one-page dashboard of the game's development, read from
// BASTIDORES.md, CHECKLIST.md and tools/docs/changelog_data.js. Self-contained
// (font and quack embedded). Run from the repo root: node tools/painel/build.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');

// things that live outside the repo files; update at each release
const STATUS = [
  { k: 'Site', v: 'Publicado na versão atual', ok: true },
  { k: 'Play Store (teste fechado Alpha)', v: '0.21.0 (12100) enviada para análise (10/12/2026); a 0.20.1 (12001) segue publicada até a aprovação', ok: false },
  { k: 'Testadores', v: '16 na lista; o Play Console já marca 12 ou mais aceitos (05/12/2026). Falta manter 12 por 14 dias seguidos para pedir a produção', ok: true },
  { k: 'Placar online', v: 'Ligado na 0.20.1 (Supabase, projeto NEONBREAKER)', ok: true },
];

// closed-test testers opted in (Play Console dashboard) and the 12 Google asks for production access
const TESTERS = { n: 12, goal: 12, when: '05/12/2026' };   // the console only says "12 or more"

const changelog = require(path.join(ROOT, 'tools/docs/changelog_data.js'));
const themes = [...rd('www/js/themes.js').matchAll(/name: '([^']+)',\s*c: '(#[0-9a-f]{6})'/gi)].map((m) => ({ n: m[1], c: m[2] }));

// ---- BASTIDORES ----
const bast = rd('BASTIDORES.md');
const curVer = (bast.match(/Versão atual publicada: \*\*([^*]+)\*\* \(([^)]+)\)/) || []).slice(1);
const section = (txt, title, level = '## ') => {
  const i = txt.indexOf('\n' + level + title);
  if (i < 0) return '';
  const rest = txt.slice(i + 1 + level.length + title.length);
  const j = rest.search(new RegExp('\\n#{1,' + (level.length - 1) + '} '));
  return j < 0 ? rest : rest.slice(0, j);
};
const items = (txt) => txt.split('\n').filter((l) => /^- /.test(l)).map((l) => {
  const m = l.match(/^- \[( |x)\] (.*)$/);
  return m ? { done: m[1] === 'x', t: m[2] } : { done: false, t: l.slice(2), plain: true };
});
const goals = items(section(bast, 'Objetivos'));
const sugText = section(bast, 'Sugestões');
const suggestions = items(sugText.split('\n### ')[0]);
const ideas = sugText.split('\n### ').slice(1).map((b) => ({ title: b.split('\n')[0].trim(), list: items(b) }));

// ---- CHECKLIST ----
const ck = rd('CHECKLIST.md').split('\n## ').slice(1).map((b) => {
  const head = b.split('\n')[0];
  const m = head.match(/^(\S+) \(([^)]+)\)/) || [null, head, ''];
  return { v: m[1], date: m[2], list: items(b).map((it) => ({ ...it, claude: /testado pelo Claude/.test(it.t), t: it.t.replace(/\s*\*\(testado pelo Claude\)\*/, '') })) };
});
const allTests = ck.flatMap((s) => s.list);
const testsDone = allTests.filter((t) => t.done).length;
const testsPending = allTests.length - testsDone;
const pendingRecent = ck.slice(0, 6).filter((s) => s.list.some((t) => !t.done));

// ---- charts data ----
const parseDate = (d) => { const [dd, mm, yy] = d.split('/').map(Number); return Date.UTC(yy, mm - 1, dd); };
const versions = [...changelog].reverse();   // oldest first
const firstDay = parseDate(versions[0].date);
const today = Date.UTC(2026, 11, 4);
const devDays = Math.round((Date.now() - firstDay) / 864e5) + 1;
const byDay = {};
versions.forEach((v) => { byDay[v.date] = (byDay[v.date] || 0) + 1; });
let acc = 0;
const cumul = Object.keys(byDay).sort((a, b) => parseDate(a) - parseDate(b)).map((d) => ({ d, n: byDay[d], c: (acc += byDay[d]) }));
const perVersion = versions.slice(-24).map((v) => ({ v: v.v, t: v.title, a: v.added.length, c: v.changed.length, f: v.fixed.length }));
const totals = versions.reduce((s, v) => ({ a: s.a + v.added.length, c: s.c + v.changed.length, f: s.f + v.fixed.length }), { a: 0, c: 0, f: 0 });

// ---- the game itself (aba O JOGO), read from the game's code ----
const { execFileSync } = require('child_process');
const lv = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e',
  "import { WORLDS, MECHS, BONUS } from './www/js/levels.js'; console.log(JSON.stringify({ WORLDS, MECHS, BONUS }));"],
  { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
const gsrc = rd('www/js/game.js'), asrc = rd('www/js/audio.js'), vsrc = rd('www/js/versus.js');
const block = (src, name) => src.slice(src.indexOf(name), src.indexOf('};', src.indexOf(name)));
const powers = [...block(gsrc, 'export const POWERS').matchAll(/(\w+):\s*\{ good: (true|false),\s*d: (\d+),[^}]*label: '([^']+)', tip: '([^']+)'/g)]
  .map((m) => ({ k: m[1], good: m[2] === 'true', d: +m[3], label: m[4], tip: m[5] }));
const perks = (name) => [...block(gsrc, name).matchAll(/(\w+):\s*\{ name: '([^']+)', desc: '([^']+)', lv: \[([^\]]*)\]/g)]
  .map((m) => ({ name: m[2], desc: m[3], lv: m[4].replace(/'/g, '').split(', ') }));
const vsCaps = [...block(vsrc, 'export const VS_CAPS').matchAll(/(\w+): \{ name: '([^']+)', text: \['([^']+)', '([^']+)'\]/g)]
  .map((m) => ({ name: m[2], me: m[3], ai: m[4] }));
const songs = Object.fromEntries([...asrc.matchAll(/(\w+):\s*\{ bpm: ([\d.]+),\s*off: [\d.]+ \},\s*\/\/ (.+)/g)].map((m) => [m[1], { name: m[3].trim(), bpm: Math.round(+m[2]) }]));
const GAME = {
  chapters: lv.WORLDS.map((w, i) => ({
    n: i + 1, name: w.name, mech: w.mech ? lv.MECHS[w.mech] : null, boss: w.boss,
    stages: w.stages.map((s) => s.name), song: songs[w.music], bossSong: songs[w.bossMusic],
    caps: powers.filter((p) => p.d === i + 1).map((p) => p.label),
    bonus: lv.BONUS.filter((b) => b.w === i).map((b) => b.name),
  })),
  powers, vsCaps, active: perks('export const ABILITIES'), passive: perks('export const PASSIVES'),
  menuSong: songs.map, fighters: [songs.fighters],
};

const testVer = (fs.readFileSync(path.join(ROOT, 'www/js/main.js'), 'utf8').match(/export const VERSION = '([^']+)'/) || [])[1] || '';   // the version on the test server
// mapa, linha do tempo e regras: private .md files (gitignored), shown only inside the panel
const secoes = (arquivo) => {
  const r = [];
  if (!fs.existsSync(path.join(ROOT, 'tools/painel', arquivo))) return r;   // private file, only on this PC
  for (const linha of rd('tools/painel/' + arquivo).split('\n')) {
    const t = linha.match(/^##\s+(.+?)\s*$/);
    if (t) { r.push({ titulo: t[1], itens: [] }); continue; }
    const i = linha.match(/^-\s+(?:\[([^\]]*)\]\s+)?(.+)$/);
    if (i && r.length) r[r.length - 1].itens.push({ selo: (i[1] || '').trim(), texto: i[2].trim() });
  }
  return r;
};
const DATA = { mapa: secoes('mapa.md'), linha: secoes('linha_do_tempo.md'), regras: secoes('regras.md'), GAME, STATUS, TESTERS, themes, curVer, testVer, goals, suggestions, ideas, ck: ck.slice(0, 12), pendingRecent, testsDone, testsPending, cumul, perVersion, totals, devDays, nVersions: versions.length, built: new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }), recent: changelog.slice(0, 8) };

const font = fs.readFileSync(path.join(ROOT, 'www/fonts/Orbitron.ttf')).toString('base64');
const quack = fs.readFileSync(path.join(ROOT, 'www/sfx/quack.wav')).toString('base64');
const tpl = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
const out = tpl
  .replace('/*FONT*/', font)
  .replace('/*QUACK*/', quack)
  .replace('/*DATA*/', JSON.stringify(DATA).replace(/</g, '\\u003c'));
// the readable copy stays on this PC only (gitignored)
fs.writeFileSync(path.join(ROOT, 'painel_aberto.html'), out);

// the published copy is encrypted: AES-256-GCM with a key from PBKDF2-SHA256 (600k rounds).
// The password comes from PAINEL_SENHA or tools/painel/senha.txt (gitignored), never from the code.
const crypto = require('crypto');
const pwFile = path.join(__dirname, 'senha.txt');
const pw = process.env.PAINEL_SENHA || (fs.existsSync(pwFile) ? fs.readFileSync(pwFile, 'utf8').trim() : '');
if (!pw) {
  console.log('Sem senha (tools/painel/senha.txt): só o painel_aberto.html foi gerado; o painel.html do site não mudou.');
} else {
  // the salt stays the same from build to build (kept in the gitignored sal.txt), so the key a
  // device remembered keeps opening new builds; a new salt would log every device out at each build.
  // The IV is new each build, as AES-GCM needs.
  const saltFile = path.join(__dirname, 'sal.txt');
  if (!fs.existsSync(saltFile)) fs.writeFileSync(saltFile, crypto.randomBytes(16).toString('base64'));
  const salt = Buffer.from(fs.readFileSync(saltFile, 'utf8').trim(), 'base64');
  const iv = crypto.randomBytes(12), it = 600000;
  const key = crypto.pbkdf2Sync(pw, salt, it, 32, 'sha256');
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([c.update(out, 'utf8'), c.final(), c.getAuthTag()]);
  const enc = { salt: salt.toString('base64'), iv: iv.toString('base64'), it, data: data.toString('base64') };
  const lock = fs.readFileSync(path.join(__dirname, 'lock.html'), 'utf8')
    .replace('/*FONT*/', font)
    .replace('/*THEMES*/', JSON.stringify(themes.map((t) => t.c)))
    .replace('/*ENC*/', JSON.stringify(enc));
  fs.writeFileSync(path.join(ROOT, 'painel.html'), lock);
  console.log('painel.html (com senha)', (lock.length / 1024).toFixed(0) + ' KB');
}
console.log('painel_aberto.html', (out.length / 1024).toFixed(0) + ' KB', '·', DATA.nVersions, 'versões ·', testsPending, 'testes pendentes ·', suggestions.length, 'sugestões');
