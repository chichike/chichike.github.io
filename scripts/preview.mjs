import { createServer } from "node:http";
import { readFileSync, statSync, watch } from "node:fs";
import { resolve, relative, isAbsolute, join, extname } from "node:path";
import { spawn } from "node:child_process";
import { buildSite, root } from "./build.mjs";

const types = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".json":"application/json", ".css":"text/css", ".jpg":"image/jpeg", ".jpeg":"image/jpeg",
  ".png":"image/png", ".svg":"image/svg+xml", ".webp":"image/webp", ".gif":"image/gif",
  ".avif":"image/avif", ".txt":"text/plain; charset=utf-8", ".md":"text/markdown; charset=utf-8"
};
export function serve(dir) {
  return createServer((req, res) => {
    try {
      if (!["GET","HEAD"].includes(req.method)) { res.writeHead(405).end(); return; }
      const url = new URL(req.url, "http://localhost");
      const name = decodeURIComponent(url.pathname);
      const path = resolve(dir, "." + (name === "/" ? "/index.html" : name));
      const rel = relative(dir, path);
      if (rel.startsWith("..") || isAbsolute(rel) || /[\\:\0]/.test(name) || !statSync(path).isFile()) throw Error();
      const data = readFileSync(path);
      res.writeHead(200, {"Content-Type":types[extname(path).toLowerCase()] || "application/octet-stream",
        "Content-Length":data.length, "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff"});
      res.end(req.method === "HEAD" ? undefined : data);
    } catch { res.writeHead(404).end("Not found"); }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const demo = process.argv.includes("--demo");
  const port = demo ? 8794 : 8793;
  const origin = "http://127.0.0.1:" + port + "/";
  const dir = await buildSite({ demo });
  let timer, pending = Promise.resolve();
  for (const file of [demo ? "examples" : "posts", "app", "site.json", "public"]) {
    watch(join(root, file), { recursive: file !== "site.json" }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        pending = pending.then(() => buildSite({ demo })).catch(error => console.error(error.message));
      }, 250);
    });
  }
  const server = serve(dir);
  server.on("error", e => {
    console.error(e.code === "EADDRINUSE" ? "预览端口已占用，请先关闭旧窗口。" : e.message);
    process.exit(1);
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(origin + "  保存后刷新，Ctrl+C 停止预览");
    if (process.argv.includes("--open") && process.platform === "win32") {
      spawn("rundll32.exe", ["url.dll,FileProtocolHandler", origin], { stdio:"ignore", windowsHide:true });
    }
  });
}
