import http from "node:http";
import path from "node:path";
import { createReadStream, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mime = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".mjs":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".webp":"image/webp", ".ogg":"audio/ogg", ".mp3":"audio/mpeg" };
const port = Number(process.env.PORT || 4173);

http.createServer((req, res) => {
  let requested;
  try { requested = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
  catch { res.writeHead(400); res.end("Bad request"); return; }
  if (requested === "/") requested = "/index.html";
  const target = path.resolve(root, "." + requested);
  if (!target.startsWith(root + path.sep) && target !== root) { res.writeHead(403); res.end("Forbidden"); return; }
  if (!existsSync(target) || !statSync(target).isFile()) { res.writeHead(404); res.end("Not found"); return; }
  res.writeHead(200, { "Content-Type": mime[path.extname(target).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  createReadStream(target).pipe(res);
}).listen(port, "127.0.0.1", () => console.log("THE LAST WITNESS prototype at http://127.0.0.1:" + port));
