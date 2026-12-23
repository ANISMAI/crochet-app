// Fungsi bantu untuk objek pattern.

export const countSteps = (pattern) =>
  (pattern?.bahagian || []).reduce((n, part) => n + (part.langkah || []).length, 0);

export const countDone = (done) => Object.values(done || {}).filter(Boolean).length;

export const isHex = (v) => /^#[0-9a-f]{3,8}$/i.test(v || "");

// Pattern sebagai teks biasa (untuk butang "Salin").
export function patternToText(p) {
  let out = `${p.nama}\n${p.ringkasan || ""}\n\nBAHAN\n`;
  out += (p.bahan || []).map((b) => `- ${b.item}: ${b.butiran}`).join("\n");
  out += "\n\nSINGKATAN\n" + (p.singkatan || []).map((s) => `- ${s.kod}: ${s.maksud}`).join("\n");
  for (const part of p.bahagian || []) {
    out +=
      `\n\n${String(part.nama).toUpperCase()}${part.warna ? " (" + part.warna + ")" : ""}\n` +
      (part.langkah || [])
        .map((s) => `${s.label}: ${s.arahan}${s.jumlah ? " (" + s.jumlah + ")" : ""}`)
        .join("\n");
    if (part.nota) out += `\nNota: ${part.nota}`;
  }
  if (p.pemasangan?.length) out += "\n\nPEMASANGAN\n" + p.pemasangan.map((x) => `- ${x}`).join("\n");
  if (p.tips?.length) out += "\n\nTIPS\n" + p.tips.map((x) => `- ${x}`).join("\n");
  return out;
}
