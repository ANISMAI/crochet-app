// Tukar permintaan Node (http.IncomingMessage) kepada Web Request, dan tulis Web Response balik.
import { Readable } from "node:stream";

export async function runWebHandler(handler, req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const request = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: hasBody ? Readable.toWeb(req) : undefined,
      duplex: hasBody ? "half" : undefined,
    });
    const response = await handler(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) {
      for await (const chunk of response.body) res.write(chunk);
    }
    res.end();
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Ralat pelayan." }));
  }
}
