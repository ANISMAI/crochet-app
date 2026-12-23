// Server produksi ringkas: hidangkan folder dist/ dan endpoint /api/pattern.
// Jalankan `npm run build` dulu, kemudian `npm start`.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handlePattern } from "./pattern.js";
import { runWebHandler } from "./node-adapter.js";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const PORT = Number(process.env.PORT || 3000);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

async function serveStatic(req, res) {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = normalize(join(DIST, path));
  if (!file.startsWith(DIST + sep) && file !== DIST) {
    res.writeHead(403).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
  } catch {
    file = join(DIST, "index.html"); // aplikasi guna #hash, jadi semua laluan lain -> index.html
  }
  try {
    const data = await readFile(file);
    const cache = file.includes(`${sep}assets${sep}`) ? "public, max-age=31536000, immutable" : "no-cache";
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": cache });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" }).end("Tak jumpa. Dah jalankan `npm run build`?");
  }
}

createServer((req, res) => {
  if (req.url.startsWith("/api/pattern")) return runWebHandler(handlePattern, req, res);
  return serveStatic(req, res);
}).listen(PORT, () => {
  console.log(`Corak Crochet berjalan di http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) console.warn("Amaran: ANTHROPIC_API_KEY belum ditetapkan.");
});
