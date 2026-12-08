// Применяет словарь ru.mjs к static/src: текстовые узлы и атрибуты (alt, aria-label, placeholder, title).
// Замена по строке целиком, разметка не трогается: меняется только текст между тегами.
import fs from 'fs'; import dict, { prefixes } from './ru.mjs';
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const tr = (raw) => {
  const t = norm(raw); if (!t) return null;
  if (dict[t] !== undefined) return dict[t];
  for (const [en, ru] of prefixes) if (t.startsWith(en)) return ru + t.slice(en.length);
  return null;
};
const files = [...fs.readdirSync('static/src/pages').map((f) => 'static/src/pages/' + f), 'static/src/partials/header.html', 'static/src/partials/footer.html'];
let hits = 0; const used = new Set();
for (const f of files) {
  let src = fs.readFileSync(f, 'utf8');
  // текст между тегами (не трогаем <script>/<style> и мета-комментарий)
  src = src.replace(/>([^<>]+)</g, (m, txt) => {
    const r = tr(txt.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' '));
    if (r === null) return m; hits++; used.add(norm(txt));
    const lead = txt.match(/^\s*/)[0], tail = txt.match(/\s*$/)[0];
    return '>' + lead + r.replace(/&/g, '&amp;').replace(/</g, '&lt;') + tail + '<';
  });
  src = src.replace(/\b(alt|aria-label|placeholder|title|data-label)="([^"]*)"/g, (m, a, v) => {
    const r = tr(v.replace(/&amp;/g, '&').replace(/&#39;/g, "'")); if (r === null) return m; hits++;
    return `${a}="${r.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;
  });
  fs.writeFileSync(f, src);
}
console.log('replaced', hits);
