// Komponen kecil yang dikongsi.
import { tokenIconSvg } from "../lib/chart.js";
import { SPECIAL_ICONS } from "../data/learn.js";
import { isHex } from "../lib/pattern.js";

// SVG dijana oleh kod kita sendiri (teks pengguna di-escape dalam chart.js).
export function Html({ html, className }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function StitchIcon({ f, k, className = "sicon" }) {
  const html = f
    ? tokenIconSvg(f)
    : `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${SPECIAL_ICONS[k] || ""}</svg>`;
  return <Html html={html} className={className} />;
}

const ICONS = {
  home: "M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z",
  magic: "M5 19L15 9M14 4v3M19 9h-3M17.5 5.5l-2 2M12 4.5l.5 1.5M19.5 12l-1.5.5",
  book: "M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM17 20h2V6M8 8h6M8 11h6",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  yarn: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5 8c5 1 10 5 12 11M4 13c4 0 8 3 9 8M9 3.6c4 3 7 8 7.6 14M14 3.3C17 6 19 9 20.6 12",
};

export function Icon({ name, size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Progress({ value, total, label = true }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="progress">
      <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
        <i style={{ width: pct + "%" }} />
      </div>
      {label && (
        <span>
          {value} / {total} langkah · {pct}%
        </span>
      )}
    </div>
  );
}

export function Swatches({ pattern }) {
  return (
    <span className="swatches">
      {(pattern?.bahagian || []).map((p, i) =>
        isHex(p.warna_hex) ? <i key={i} style={{ background: p.warna_hex }} title={p.warna || p.nama} /> : null,
      )}
    </span>
  );
}

export function Spinner({ children }) {
  return (
    <div className="loading">
      <span className="spin" aria-hidden="true" /> {children}
    </div>
  );
}
