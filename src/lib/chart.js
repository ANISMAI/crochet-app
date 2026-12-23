// Penjana carta simbol crochet (SVG) daripada token "carta" dalam setiap langkah.

const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

// Ketinggian relatif setiap jahitan asas.
export const HEIGHTS = { ch: 1, sl: 1, sc: 1, hdc: 1.45, dc: 1.9, tr: 2.35 };

const NAMES = {
  US: {
    ch: "chain",
    sl: "slip stitch",
    sc: "single crochet",
    hdc: "half double crochet",
    dc: "double crochet",
    tr: "treble crochet",
  },
  UK: {
    ch: "chain",
    sl: "slip stitch",
    sc: "double crochet",
    hdc: "half treble",
    dc: "treble",
    tr: "double treble",
  },
};

export const ABBR = {
  US: { ch: "ch", sl: "sl st", sc: "sc", hdc: "hdc", dc: "dc", tr: "tr" },
  UK: { ch: "ch", sl: "ss", sc: "dc", hdc: "htr", dc: "tr", tr: "dtr" },
};

const BASE_ORDER = ["ch", "sl", "sc", "hdc", "dc", "tr"];

// "(sc inc)*6" -> ["sc","inc","sc","inc",...]
export function parseCarta(text) {
  const s = String(text || "").toLowerCase();
  let i = 0;
  let guard = 0;
  const readTimes = () => {
    const m = /^\s*[*x×]\s*(\d+)/.exec(s.slice(i));
    if (!m) return 1;
    i += m[0].length;
    return Math.min(+m[1], 120);
  };
  const readGroup = () => {
    const out = [];
    while (i < s.length && guard++ < 5000) {
      const c = s[i];
      if (c === ")" || c === "]") {
        i++;
        break;
      }
      if (c === "(" || c === "[") {
        i++;
        const inner = readGroup();
        const n = readTimes();
        for (let k = 0; k < n; k++) out.push(...inner);
        continue;
      }
      const m = /^[a-z0-9]+/.exec(s.slice(i));
      if (!m) {
        i++;
        continue;
      }
      i += m[0].length;
      const n = readTimes();
      for (let k = 0; k < n; k++) out.push(m[0]);
    }
    return out;
  };
  return readGroup()
    .filter((t) => t !== "mr")
    .slice(0, 240);
}

// Token -> { k: "one" | "fan" | "tog", b: jahitan asas, n: bilangan }
export function tokenInfo(tok) {
  tok = { inc: "2sc", dec: "sc2tog", slst: "sl", ss: "sl", picot: "ch" }[tok] || tok;
  let m = /^(\d)(sc|hdc|dc|tr)$/.exec(tok);
  if (m) return { k: "fan", b: m[2], n: Math.min(+m[1], 7) };
  m = /^(sc|hdc|dc|tr)(\d)tog$/.exec(tok);
  if (m) return { k: "tog", b: m[1], n: Math.min(+m[2], 5) };
  if (HEIGHTS[tok]) return { k: "one", b: tok, n: 1 };
  return { k: "one", b: "sc", n: 1 };
}

// Kunci halaman "Belajar" untuk satu token.
export function learnKey(t) {
  if (t.k === "one") return t.b;
  if (t.k === "fan") return t.b === "sc" ? "inc" : "shell";
  return t.b === "sc" ? "dec" : "dctog";
}

export function tokenLabel(t, terms = "US") {
  const a = ABBR[terms][t.b];
  if (t.k === "one") return { title: a, sub: NAMES[terms][t.b] };
  if (t.k === "fan")
    return {
      title: t.n === 2 && t.b === "sc" ? "inc" : `${t.n} ${a} sekali`,
      sub: `${t.n} ${a} dalam satu stitch`,
    };
  return {
    title: t.n === 2 && t.b === "sc" ? "dec" : `${a}${t.n}tog`,
    sub: `${t.n} ${a} dicantum jadi satu`,
  };
}

// Simbol satu jahitan asas, berdiri di titik (0,0) dan naik ke atas setinggi h.
export function stitchSvg(base, w, h, stem) {
  if (base === "sc" && stem) {
    const r = Math.max(2, Math.min(w, h) * 0.2);
    const y = -h * 0.72;
    return `<path d="M0 0L0 ${y + r}M${-r} ${y - r}L${r} ${y + r}M${r} ${y - r}L${-r} ${y + r}"/>`;
  }
  if (base === "ch") {
    const rx = Math.max(2.5, w * 0.4);
    const ry = Math.max(2, Math.min(h * 0.22, rx * 0.55));
    return `<ellipse cx="0" cy="${-h / 2}" rx="${rx}" ry="${ry}"/>`;
  }
  if (base === "sl")
    return `<ellipse cx="0" cy="${-h * 0.4}" rx="${Math.min(w * 0.28, 4.5)}" ry="${Math.min(w * 0.18, 2.8)}" fill="currentColor"/>`;
  if (base === "sc") {
    const r = Math.max(2.4, Math.min(w, h) * 0.3);
    const y = -h * 0.5;
    return `<path d="M${-r} ${y - r}L${r} ${y + r}M${r} ${y - r}L${-r} ${y + r}"/>`;
  }
  const bar = Math.max(3, w * 0.34);
  let d = `M0 0V${-h}M${-bar} ${-h}H${bar}`;
  const slashes = { hdc: 0, dc: 1, tr: 2 }[base];
  for (let k = 0; k < slashes; k++) {
    const y = -h * (0.42 + k * 0.2);
    d += `M${-bar * 0.7} ${y + 2.5}L${bar * 0.7} ${y - 2.5}`;
  }
  return `<path d="${d}"/>`;
}

// Simbol satu token (termasuk kipas/increase dan cantum/decrease).
export function tokenSvg(t, w, h) {
  if (t.k === "one") return stitchSvg(t.b, w, h);
  const n = t.n;
  const sw = Math.max(5, (w / n) * 1.1);
  let out = "";
  for (let k = 0; k < n; k++) {
    const off = k - (n - 1) / 2;
    if (t.k === "fan") {
      const angle = off * Math.min(36, 90 / n);
      out += `<g transform="rotate(${angle.toFixed(1)})">${stitchSvg(t.b, sw, h, 1)}</g>`;
    } else {
      const x = ((off * w) / n) * 1.3;
      const len = Math.hypot(x, h);
      const angle = (-Math.atan2(x, h) * 180) / Math.PI;
      const body =
        t.b === "sc"
          ? `<path d="M0 ${(-len * 0.38).toFixed(1)}L0 ${(-len).toFixed(1)}"/>` +
            stitchSvg("sc", sw, len * 0.5)
          : stitchSvg(t.b, sw, len);
      out += `<g transform="translate(${x.toFixed(1)} 0) rotate(${angle.toFixed(1)})">${body}</g>`;
    }
  }
  return out;
}

const tokenWidth = (t) => (t.k === "fan" ? Math.max(1, t.n * 0.75) : 1);
const rowHeight = (toks) => 20 * Math.max(1, ...toks.map((t) => HEIGHTS[t.b] || 1));
const stateClass = (stepIdx, cur) =>
  cur == null || stepIdx < cur ? "past" : stepIdx === cur ? "cur" : "fut";
const SVG_ATTRS =
  'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

// Kembangkan langkah bahagian kepada senarai pusingan/baris (dengan "ulang").
function buildRows(part) {
  const rows = [];
  (part.langkah || []).forEach((step, si) => {
    if (!step.carta) return;
    const toks = parseCarta(step.carta);
    if (!toks.length) return;
    const times = Math.max(1, Math.min(+step.ulang || 1, 12));
    for (let k = 0; k < times; k++) rows.push({ si, toks: toks.map(tokenInfo) });
  });
  return rows;
}

function roundChart(rows, cur) {
  let radius = 13;
  let body = '<circle r="8" stroke-dasharray="2 2"/>';
  rows.forEach((row) => {
    const h = rowHeight(row.toks);
    const total = row.toks.reduce((a, t) => a + tokenWidth(t), 0);
    const mid = radius + h / 2;
    let acc = 0;
    let g = "";
    row.toks.forEach((t) => {
      const tw = tokenWidth(t);
      const ang = ((acc + tw / 2) / total) * 2 * Math.PI;
      acc += tw;
      const w = ((2 * Math.PI * mid * tw) / total) * 0.85;
      const r0 = radius + h * 0.06;
      const x = r0 * Math.sin(ang);
      const y = -r0 * Math.cos(ang);
      g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((ang * 180) / Math.PI).toFixed(1)})">${tokenSvg(t, w, h * 0.86)}</g>`;
    });
    body += `<g class="${stateClass(row.si, cur)}">${g}</g>`;
    radius += h;
  });
  const v = radius + 6;
  return `<svg viewBox="${-v} ${-v} ${2 * v} ${2 * v}" ${SVG_ATTRS} role="img" aria-label="Carta simbol pusingan">${body}</svg>`;
}

function rowChart(rows, cur, part) {
  let y = 0;
  let body = "";
  let maxW = 0;
  const widths = rows.map((row) => {
    const w = row.toks.reduce((a, t) => a + tokenWidth(t), 0) * 20;
    maxW = Math.max(maxW, w);
    return w;
  });
  rows.forEach((row, ri) => {
    const h = rowHeight(row.toks);
    let x = -widths[ri] / 2;
    let g = "";
    (ri % 2 ? [...row.toks].reverse() : row.toks).forEach((t) => {
      const w = tokenWidth(t) * 20;
      g += `<g transform="translate(${(x + w / 2).toFixed(1)} ${(-y).toFixed(1)})">${tokenSvg(t, w * 0.85, h * 0.86)}</g>`;
      x += w;
    });
    const label = esc(String(part.langkah?.[row.si]?.label || "").slice(0, 8));
    g += `<text x="${-maxW / 2 - 8}" y="${(-y - h / 2 + 3).toFixed(1)}" text-anchor="end">${ri % 2 ? "←" : "→"} ${label}</text>`;
    body += `<g class="${stateClass(row.si, cur)}">${g}</g>`;
    y += h + 2;
  });
  const half = maxW / 2 + 52;
  return `<svg viewBox="${-half} ${-y - 6} ${2 * half} ${y + 14}" ${SVG_ATTRS} role="img" aria-label="Carta simbol baris">${body}</svg>`;
}

// Carta penuh satu bahagian. `cur` = indeks langkah yang sedang dibuat (diserlahkan).
export function partChart(part, cur) {
  const rows = buildRows(part);
  if (!rows.length) return "";
  return part.carta_jenis === "baris" ? rowChart(rows, cur, part) : roundChart(rows, cur);
}

export function tokenIconSvg(t) {
  return `<svg viewBox="-24 -38 48 46" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${tokenSvg(t, t.k === "fan" ? 24 : 16, 30)}</svg>`;
}

const tokenKey = (t) => (t.k === "one" ? t.b : t.k + t.b + t.n);

// Semua jenis token unik dalam satu pattern (untuk petunjuk simbol).
export function patternTokens(pattern) {
  const map = new Map();
  for (const part of pattern?.bahagian || [])
    for (const step of part.langkah || [])
      for (const tok of parseCarta(step.carta)) {
        const t = tokenInfo(tok);
        map.set(tokenKey(t), t);
      }
  return [...map.entries()]
    .sort(
      (a, b) =>
        BASE_ORDER.indexOf(a[1].b) - BASE_ORDER.indexOf(b[1].b) || a[0].localeCompare(b[0]),
    )
    .map((e) => e[1]);
}

export function stepTokens(step) {
  const map = new Map();
  for (const tok of parseCarta(step?.carta)) {
    const t = tokenInfo(tok);
    map.set(tokenKey(t), t);
  }
  return [...map.values()];
}

// Perbandingan ketinggian jahitan untuk halaman "Jenis jahitan".
export function heightsSvg() {
  const col = 88;
  const W = BASE_ORDER.length * col;
  const items = BASE_ORDER.map((b, k) => {
    const h = b === "ch" || b === "sl" ? 28 : 48 * HEIGHTS[b];
    const x = k * col + col / 2;
    return (
      `<g transform="translate(${x} 150)">${stitchSvg(b, 30, h)}</g>` +
      `<text x="${x}" y="172" text-anchor="middle">${ABBR.US[b]}</text>` +
      `<text class="u" x="${x}" y="186" text-anchor="middle">UK: ${ABBR.UK[b]}</text>`
    );
  }).join("");
  return `<svg viewBox="0 0 ${W} 190" role="img" aria-label="Perbandingan ketinggian jahitan" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
   <path d="M10 150H${W - 10}" stroke-width="1" stroke-dasharray="4 4" opacity=".5"/>
   ${items}
  </svg>`;
}
