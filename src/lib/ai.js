// Panggilan ke endpoint /api/pattern (server yang hubungi Claude).

const PASS_KEY = "corak-pass";

export function getPassword() {
  try {
    return localStorage.getItem(PASS_KEY) || "";
  } catch {
    return "";
  }
}

export function setPassword(v) {
  try {
    localStorage.setItem(PASS_KEY, v);
  } catch {
    /* storage disekat */
  }
}

// Ambil objek JSON pertama yang lengkap daripada jawapan AI.
export function parsePatternJson(text) {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("Jawapan AI tak dalam format yang dijangka. Cuba lagi.");
  const p = JSON.parse(text.slice(a, b + 1));
  if (!Array.isArray(p.bahagian)) p.bahagian = [];
  return p;
}

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(new Error("Tak dapat baca gambar."));
    r.readAsDataURL(blob);
  });

/**
 * Minta pattern daripada AI.
 * - hist: jawapan dan permintaan terdahulu berselang-seli [jawapan0, minta1, jawapan1, ...]
 * - request: permintaan "Betulkan pattern" baru (kosong untuk jana pertama kali)
 */
export async function requestPattern({ opts, blobs, hist = [], request = "" }, onProgress) {
  const images = await Promise.all(
    blobs.map(async (b) => ({ media_type: b.type || "image/jpeg", data: await blobToBase64(b) })),
  );
  const res = await fetch("/api/pattern", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-app-password": getPassword() },
    body: JSON.stringify({ opts, images, hist, request }),
  });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw { code: j.code || "http", message: j.error || `Ralat pelayan (${res.status}).` };
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += dec.decode(value, { stream: true });
    onProgress?.(text.length);
  }
  const errAt = text.indexOf("[[RALAT]]");
  if (errAt >= 0) throw { code: "ai", message: text.slice(errAt + 9).trim() };
  const truncated = text.includes("[[TERPOTONG]]");
  text = text.replace("[[TERPOTONG]]", "");
  return { pattern: parsePatternJson(text), text, truncated };
}

export function errorMessage(e) {
  if (e?.code === "rate_limited") return "Terlalu banyak permintaan. Tunggu sekejap dan cuba lagi.";
  if (e?.code === "password") return "Masukkan kata laluan untuk guna AI.";
  if (e instanceof TypeError) return "Tak dapat sambung ke pelayan. Semak internet kau.";
  return e?.message || String(e);
}

// Kecilkan gambar (maks 1400 px) sebelum dihantar.
export async function shrinkImage(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((resolve) => c.toBlob(resolve, "image/jpeg", 0.88));
}
