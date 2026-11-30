// Languages. The game is written in Portuguese; every text drawn on the canvas goes through
// tr() on its way to fillText / strokeText / measureText, so the rest of the code never has to know.
// Each js/lang/<code>.js maps the Portuguese text to the translation. Numbers become '#'
// ("+# MOEDAS" covers "+64 MOEDAS"), '{}' stands for a name in the middle of a sentence, and
// texts joined with " · ", ": " or two spaces are translated piece by piece.

export const LANGS = [
  { code: 'pt', name: 'PORTUGUÊS' },
  { code: 'en', name: 'ENGLISH' },
  { code: 'es', name: 'ESPAÑOL' },
  { code: 'fr', name: 'FRANÇAIS' },
  { code: 'de', name: 'DEUTSCH' },
  { code: 'it', name: 'ITALIANO' },
  { code: 'ja', name: '日本語' },
  { code: 'zh', name: '中文' },
];

let lang = 'pt';
let dict = null;              // Map pt -> translation
let outs = null;              // every translation, so a text already translated is left alone
let pats = [];                // [regex, translation] for the keys with {}
let cache = new Map();
export const missed = new Set();   // texts with no translation (for checking, through __nb)

// small grammar fixes for names dropped into a sentence ("DERROTA A EL SUPERVISOR")
const FIX = {
  es: [[/\bA EL\b/g, 'AL']],
  de: [[/\bBESIEGE DER\b/g, 'BESIEGE DEN']],
};
const SEP = /(\s*▼\s+|\s+·\s+|:\s+|\s{2,}|\s+›\s+)/;
const NUM = /[-+]?\d+(?:[.,]\d+)*/g;

function pickDefault() {
  try {
    const saved = localStorage.getItem('nb_lang');
    if (saved) { const v = JSON.parse(saved); if (LANGS.some((l) => l.code === v)) return v; }
  } catch (e) { /* ignore */ }
  const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || 'pt').toLowerCase();
  const hit = LANGS.find((l) => nav.startsWith(l.code));
  return hit ? hit.code : 'en';
}

export function getLang() { return lang; }

export async function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) code = 'pt';
  let d = null;
  if (code !== 'pt') {
    try { d = (await import(`./lang/${code}.js`)).default; } catch (e) { d = null; code = 'pt'; }
  }
  lang = code;
  dict = d ? new Map(Object.entries(d)) : null;
  outs = d ? new Set(Object.values(d)) : null;
  pats = [];
  if (d) {
    for (const [k, v] of Object.entries(d)) {
      if (!k.includes('{}')) continue;
      const esc = k.split('{}').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      pats.push([new RegExp('^' + esc.join('(.+?)') + '$'), v]);
    }
  }
  cache = new Map();
  kept.clear();
  missed.clear();
  try { localStorage.setItem('nb_lang', JSON.stringify(code)); } catch (e) { /* ignore */ }
  try { document.documentElement.lang = code; } catch (e) { /* ignore */ }
}

// one piece, already trimmed
function look(s) {
  if (!s || !/\p{L}/u.test(s)) return s;
  let r = dict.get(s);
  if (r !== undefined) return r;
  if (outs.has(s)) return s;
  const nums = [];
  const k = s.replace(NUM, (m) => { nums.push(m); return '#'; });
  if (nums.length) {
    r = dict.get(k);
    if (r !== undefined) { let i = 0; return r.replace(/#/g, () => (i < nums.length ? nums[i++] : '#')); }
    // a number at the start or at the end: "NÍVEL 2", "64 MOEDAS"
    let m = s.match(/^(.*\p{L}.*?)\s+(\S*\d\S*)$/u);
    if (m) { const a = look(m[1]); if (a !== null) return a + ' ' + m[2]; }
    m = s.match(/^(\S*\d\S*)\s+(.*\p{L}.*)$/u);
    if (m) { const b = look(m[2]); if (b !== null) return m[1] + ' ' + b; }
  }
  for (const [re, v] of pats) {
    const m = s.match(re);
    if (!m) continue;
    const args = m.slice(1);
    let i = 0;
    // each {} takes the name in the same place, translated too
    return v.replace(/\{\}/g, () => { const a = args[i++]; return a === undefined ? '' : (look(a) ?? a); });
  }
  return null;
}

function translate(s) {
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2];
  let r = look(core);
  if (r === null) {
    const parts = core.split(SEP);
    if (parts.length > 1) {
      let any = false;
      r = parts.map((p, i) => {
        if (i % 2) return p;
        const t = look(p.trim());
        if (t === null) return p;
        any = true;
        return p.replace(p.trim(), t);
      }).join('');
      if (!any) r = null;
    }
  }
  if (r === null) {
    if (/\p{Ll}{2}|\p{Lu}{3}/u.test(core) && missed.size < 500) missed.add(core);
    return s;
  }
  for (const [re, to] of FIX[lang] || []) r = r.replace(re, to);
  return m[1] + r + m[3];
}

// text typed letter by letter is translated whole first; its pieces must not be looked up again
// ("e", the start of a line, would turn into "and")
let rawDepth = 0;
export function raw(fn) { rawDepth++; try { return fn(); } finally { rawDepth--; } }
// lines cut from a text that was already translated (see wrap() in main.js)
const kept = new Set();
export function keep(s) { if (dict !== null && kept.size < 3000) kept.add(s); return s; }

export function tr(s) {
  if (dict === null || rawDepth > 0 || typeof s !== 'string' || s === '' || kept.has(s)) return s;
  let r = cache.get(s);
  if (r === undefined) {
    r = translate(s);
    if (cache.size > 4000) cache.clear();
    cache.set(s, r);
  }
  return r;
}

// Every canvas text goes through tr(). A translation longer than the Portuguese is squeezed
// a little, so it still fits where the Portuguese fitted.
const SQUEEZE = 1.3;
(function patch() {
  const P = CanvasRenderingContext2D.prototype;
  const fill = P.fillText, stroke = P.strokeText, measure = P.measureText;
  const limit = (c, s, t) => {
    if (t === s) return Infinity;
    const w0 = measure.call(c, s).width;
    // big titles usually fill their card already, so they may hardly grow
    const px = +((c.font.match(/(\d+(?:\.\d+)?)px/) || [])[1] || 20);
    if (px >= 28) return w0 * 1.05;
    return Math.max(w0 * SQUEEZE, w0 + 28);   // a short word may grow a little more ("e" -> "and")
  };
  P.fillText = function (s, x, y, maxW) {
    const t = tr(s);
    const lim = limit(this, s, t);
    if (lim !== Infinity && measure.call(this, t).width > lim) maxW = Math.min(maxW ?? Infinity, lim);
    return maxW === undefined || maxW === Infinity ? fill.call(this, t, x, y) : fill.call(this, t, x, y, maxW);
  };
  P.strokeText = function (s, x, y, maxW) {
    const t = tr(s);
    const lim = limit(this, s, t);
    if (lim !== Infinity && measure.call(this, t).width > lim) maxW = Math.min(maxW ?? Infinity, lim);
    return maxW === undefined || maxW === Infinity ? stroke.call(this, t, x, y) : stroke.call(this, t, x, y, maxW);
  };
  P.measureText = function (s) {
    const t = tr(s);
    const m = measure.call(this, t);
    if (t === s) return m;
    const lim = limit(this, s, t);
    if (m.width <= lim) return m;
    return { width: lim, actualBoundingBoxAscent: m.actualBoundingBoxAscent, actualBoundingBoxDescent: m.actualBoundingBoxDescent,
      actualBoundingBoxLeft: m.actualBoundingBoxLeft, actualBoundingBoxRight: m.actualBoundingBoxRight };
  };
})();

await setLang(pickDefault());
