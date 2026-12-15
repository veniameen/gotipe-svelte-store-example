import { readFile } from "node:fs/promises";
import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 5490);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Pass a port between 1 and 65535");
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/typing.html", ["typing.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/media/shared-store.mp4", ["media/shared-store.mp4", "video/mp4"]],
]);
const content = new Map();
for (const [path, [file, type]] of files) content.set(path, { bytes: await readFile(`dist/${file}`), type });
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://127.0.0.1").pathname;
  const item = content.get(path);
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
  } else if (!item) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  } else {
    response.writeHead(200, { "Content-Type": item.type, "Cache-Control": "no-store" });
    response.end(request.method === "HEAD" ? undefined : item.bytes);
  }
});
server.listen(port, "127.0.0.1", () => console.log(`Preview: http://127.0.0.1:${port}/ (Ctrl+C to stop)`));
process.on("SIGINT", () => server.close());
process.on("SIGTERM", () => server.close());
