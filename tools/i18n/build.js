// node build.js <outdir> : checks every <code>.txt against keys.txt and writes <outdir>/<code>.js
const fs = require('fs'), path = require('path');
const keys = fs.readFileSync(path.join(__dirname, 'keys.txt'), 'utf8').split('\n').map((l) => l.replace(/\r$/, '')).filter((l) => l !== '');
const outDir = process.argv[2];
let bad = 0;
const cnt = (s, t) => s.split(t).length - 1;
for (const f of fs.readdirSync(__dirname).filter((f) => /^[a-z]{2}\.txt$/.test(f))) {
  const code = f.slice(0, 2);
  const lines = fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').map((l) => l.replace(/\r$/, '')).filter((l) => l !== '');
  const obj = {};
  lines.forEach((l, i) => {
    const m = l.match(/^(\d+)\t(.*)$/);
    if (!m) { console.log(code, 'bad line', i + 1, l); bad++; return; }
    const n = +m[1], t = m[2];
    if (n !== i + 1) { console.log(code, 'numbering', i + 1, 'got', n); bad++; }
    const k = keys[n - 1];
    if (k === undefined) { console.log(code, 'extra', n); bad++; return; }
    if (cnt(k, '#') !== cnt(t, '#') || cnt(k, '{}') !== cnt(t, '{}')) { console.log(code, n, 'placeholders', JSON.stringify(k), JSON.stringify(t)); bad++; }
    if (k.startsWith('>') !== t.startsWith('>')) { console.log(code, n, '> mismatch'); bad++; }
    if (/\.$/.test(k) && !/[.。…]$/.test(t)) console.log(code, n, 'warn: no final period', t);
    // diary lines are typed in a monospace font: about 46 columns fit (wide characters take 2)
    const cols = [...t].reduce((a, ch) => a + (/[　-鿿＀-￯]/.test(ch) ? 2 : 1), 0);
    if (((n >= 355 && n <= 411) || (n >= 65 && n <= 67)) && cols > 46) { console.log(code, n, 'diary line too long', cols, t); bad++; }
    if (k.length > 30 && (t.length > k.length * 1.8 || t.length < k.length * 0.25)) console.log(code, n, 'warn: length', k, '=>', t);
    if (t !== k) obj[k] = t;
  });
  if (lines.length !== keys.length) { console.log(code, 'count', lines.length, 'of', keys.length); bad++; }
  if (outDir) fs.writeFileSync(path.join(outDir, code + '.js'),
    '// generated from the translation tables; Portuguese text -> ' + code + '\nexport default ' + JSON.stringify(obj, null, 0).replace(/","/g, '",\n"') + ';\n');
  console.log(code, 'ok', Object.keys(obj).length);
}
process.exit(bad ? 1 : 0);
