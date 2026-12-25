// Serves out/ the way GitHub Pages does: directory indexes and a 404 page.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { createGzip } from "node:zlib";

const root = resolve("out");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".woff2": "font/woff2", ".pdf": "application/pdf", ".txt": "text/plain", ".xml": "application/xml",
};

createServer((req, res) => {
  let path;
  try {
    path = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (path !== root && !path.startsWith(root + sep)) return void res.writeHead(403).end();
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  const found = existsSync(path);
  if (!found) path = join(root, "404.html");
  const type = types[extname(path)] ?? "application/octet-stream";
  const zip = /text|javascript|json|svg|xml/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  res.writeHead(found ? 200 : 404, { "content-type": type, ...(zip && { "content-encoding": "gzip" }) });
  const file = createReadStream(path);
  (zip ? file.pipe(createGzip()) : file).pipe(res);
}).listen(4173, () => console.log("http://localhost:4173"));
