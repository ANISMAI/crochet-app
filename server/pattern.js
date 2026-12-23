// Pengendali POST /api/pattern: hantar gambar + tetapan ke Claude dan strim jawapan (teks JSON).
// Guna Web standard Request/Response supaya boleh dipakai oleh server Node, Vite dev dan Vercel.
import Anthropic from "@anthropic-ai/sdk";
import { createHash, timingSafeEqual } from "node:crypto";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
const MAX_BODY = 15 * 1024 * 1024; // 15 MB
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

let client;
const getClient = () => (client ??= new Anthropic());

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const clip = (v, n = 500) => String(v ?? "").slice(0, n);

function passwordOk(given) {
  const want = process.env.APP_PASSWORD;
  if (!want) return true;
  const a = createHash("sha256").update(String(given || "")).digest();
  const b = createHash("sha256").update(want).digest();
  return timingSafeEqual(a, b);
}

function generatePrompt(count, o) {
  return `Kau pakar crochet yang menulis pattern dan melukis carta simbol. Gambar yang dilampirkan (${count} gambar) mungkin:
(a) gambar hasil crochet yang dah siap (mungkin sudut berlainan bagi objek sama), atau
(b) carta/diagram simbol crochet (oval = ch, X = sc, T = hdc, T dengan satu garis = dc, titik = sl st).
Untuk (a), anggar cara membuatnya. Untuk (b), baca simbol dengan teliti dan tukar ke arahan bertulis.

Tetapan pengguna:
- Tahap kemahiran: ${o.level} (sesuaikan tahap penerangan; pemula perlukan arahan lebih terperinci)
- Terma jahitan dalam teks arahan: ${o.terms} ${o.terms === "UK" ? "(dc=single crochet US, tr=double crochet US, dsb.)" : "(sc, hdc, dc, dsb.)"}
- Saiz anggaran: ${o.size || "tidak dinyatakan, anggar sendiri"}
- Maklumat tambahan: ${o.notes || "tiada"}

Peraturan:
- Tulis semua teks dalam Bahasa Melayu santai yang jelas, tapi kekalkan singkatan jahitan crochet dalam Bahasa Inggeris.
- Pecahkan ikut bahagian (contoh: kepala, badan, tangan) dan tulis setiap pusingan/baris.
- Jumlah stitch mesti konsisten secara matematik antara pusingan.
- Kalau sesuatu tak jelas, buat andaian munasabah dan senaraikan dalam "andaian".
- Kalau gambar bukan crochet langsung, pulangkan nama "Bukan crochet", bahagian kosong, dan terangkan dalam ringkasan.

CARTA SIMBOL (wajib bagi setiap langkah yang boleh dilukis):
- Setiap bahagian ada "carta_jenis": "bulat" (dikait dalam pusingan dari tengah, cth amigurumi, granny square, coaster) atau "baris" (dikait ke depan-belakang, cth skaf, bow, segi empat rata) atau "tiada".
- Setiap langkah ada "carta": rentetan token jahitan untuk SATU pusingan/baris penuh, dalam terma US SENTIASA (walaupun teks guna UK).
- Token: ch, sl, sc, hdc, dc, tr, inc (=2 sc dalam satu stitch), dec (=2 sc dicantum), 2dc / 3dc / 5dc (beberapa stitch dalam satu stitch, contohnya shell), dc2tog / dc3tog (dicantum).
- Ulangan: "sc*6" = 6 sc; "(sc inc)*6" = ulang kumpulan 6 kali. Pisahkan token dengan ruang.
- Jumlah token mesti sepadan dengan jumlah stitch pusingan itu. Untuk carta baris, baris pertama biasanya "ch*N" (foundation chain).
- Kalau satu langkah meliputi beberapa pusingan sama (cth R7–R10), beri "ulang": 4.
- Langkah yang tak boleh dilukis (cth pemasangan, tangkai) biarkan "carta" kosong "".

Pulangkan HANYA satu objek JSON yang sah, tanpa teks lain, ikut bentuk ini:
{"nama":"","jenis":"","tahap":"Mudah|Sederhana|Sukar","keyakinan":"tinggi|sederhana|rendah","saiz_siap":"","ringkasan":"",
"bahan":[{"item":"","butiran":""}],
"singkatan":[{"kod":"","maksud":""}],
"bahagian":[{"nama":"","warna":"","warna_hex":"#rrggbb","carta_jenis":"bulat","langkah":[{"label":"R1","arahan":"6 sc dalam magic ring","jumlah":"6","carta":"sc*6","ulang":1}],"nota":""}],
"pemasangan":[""],"tips":[""],"andaian":[""]}`;
}

const refinePrompt = (req) =>
  `Betulkan pattern ini ikut permintaan: "${req}". Pulangkan semula KESELURUHAN pattern sebagai satu objek JSON yang sah dengan bentuk yang sama (termasuk carta_jenis, carta dan ulang), tanpa teks lain.`;

// Bina mesej perbualan. hist = [jawapan0, minta1, jawapan1, ...]
function buildMessages(body) {
  const images = Array.isArray(body.images) ? body.images : [];
  if (!images.length || images.length > 3) throw new Error("Hantar 1 hingga 3 gambar.");
  for (const im of images)
    if (!IMAGE_TYPES.has(im?.media_type) || typeof im.data !== "string" || !im.data)
      throw new Error("Format gambar tak disokong.");

  const o = body.opts || {};
  const opts = {
    level: ["Pemula", "Sederhana", "Mahir"].includes(o.level) ? o.level : "Sederhana",
    terms: o.terms === "UK" ? "UK" : "US",
    size: clip(o.size, 200),
    notes: clip(o.notes, 1000),
  };

  const messages = [
    {
      role: "user",
      content: [
        ...images.map((im) => ({
          type: "image",
          source: { type: "base64", media_type: im.media_type, data: im.data },
        })),
        { type: "text", text: generatePrompt(images.length, opts) },
      ],
    },
  ];

  const hist = Array.isArray(body.hist) ? body.hist.slice(0, 40) : [];
  const request = clip(body.request, 1000).trim();
  if (request) {
    if (!hist.length || hist.length % 2 === 0) throw new Error("Sejarah perbualan tak lengkap. Jana semula pattern.");
    hist.forEach((h, i) => {
      messages.push(
        i % 2 === 0
          ? { role: "assistant", content: clip(h, 200000) }
          : { role: "user", content: refinePrompt(clip(h, 1000)) },
      );
    });
    messages.push({ role: "user", content: refinePrompt(request) });
  }
  return messages;
}

function friendlyError(e) {
  if (e?.name === "CredentialsError")
    return "Server belum ada kunci API Anthropic. Tetapkan ANTHROPIC_API_KEY dalam fail .env.";
  if (e instanceof Anthropic.RateLimitError) return "Terlalu banyak permintaan ke AI. Tunggu sekejap dan cuba lagi.";
  if (e instanceof Anthropic.AuthenticationError) return "Kunci API Anthropic di server tak sah. Semak tetapan server.";
  if (e instanceof Anthropic.BadRequestError) return "Permintaan ditolak oleh AI: " + (e.message || "");
  if (e instanceof Anthropic.APIConnectionError) return "Server tak dapat sambung ke AI. Cuba lagi.";
  if (e instanceof Anthropic.APIError) return "Ralat AI: " + (e.message || e.status);
  return e?.message || String(e);
}

export async function handlePattern(request) {
  if (request.method !== "POST") return json(405, { error: "Guna POST." });
  if (!passwordOk(request.headers.get("x-app-password")))
    return json(401, { code: "password", error: "Kata laluan salah atau belum dimasukkan." });

  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_BODY) return json(413, { error: "Gambar terlalu besar." });

  let messages;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, { error: "Gambar terlalu besar." });
    messages = buildMessages(JSON.parse(raw));
  } catch (e) {
    return json(400, { error: e instanceof SyntaxError ? "Data tak sah." : e.message });
  }

  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        const stream = getClient().beta.messages.stream({
          model: MODEL,
          max_tokens: 64000,
          thinking: { type: "adaptive" },
          output_config: { effort: "high" },
          // Kalau model menolak atas sebab polisi, API cuba semula dengan model sandaran.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          messages,
        });
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            controller.enqueue(enc.encode(ev.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(enc.encode("\n[[RALAT]] AI tak dapat memproses gambar ini. Cuba gambar lain."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(enc.encode("[[TERPOTONG]]"));
        }
      } catch (e) {
        console.error("[api/pattern]", e);
        controller.enqueue(enc.encode("\n[[RALAT]] " + friendlyError(e)));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
