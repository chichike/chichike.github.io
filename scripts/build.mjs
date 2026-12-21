import { build } from "esbuild";
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, mkdtempSync,
  renameSync, rmSync, lstatSync } from "node:fs";
import { join, resolve, dirname, basename } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { readPosts } from "./content.mjs";

export const root = resolve(import.meta.dirname, "..");
const text = file => readFileSync(join(root, file), "utf8");
const escape = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;")
  .replaceAll(">","&gt;").replaceAll('"',"&quot;");
const theme = `let t;try{t=localStorage.getItem('chike-color-mode')}catch{}document.documentElement.dataset.theme=(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))?"dark":"light";`;
// Set before the first paint so a deep link never flashes the curtain while JS loads.
const opening = `if(!["","#/","#home","#/home"].includes(location.hash))document.documentElement.classList.add("skip-opening");`;

function readProfile() {
  const { name, bio = "", about = "", github, bilibili, qq, email, projects = [] } = JSON.parse(text("site.json"));
  if (!name?.trim()) throw Error("site.json 中没有设置昵称");
  for (const [url, host] of [[github, "github.com"], [bilibili, "space.bilibili.com"]]) {
    if (url && (new URL(url).origin !== "https://" + host || !url.startsWith("https://" + host + "/"))) {
      throw Error("个人主页地址应以 https://" + host + "/ 开头");
    }
  }
  if (qq && !/^\d{5,12}$/.test(qq)) throw Error("请检查 QQ 号码");
  if (!Array.isArray(projects)) throw Error("site.json 的 projects 应为数组");
  const links = projects.map(({ title, stack = "", url }, i) => {
    if (typeof title !== "string" || !title.trim() || typeof stack !== "string" ||
        typeof url !== "string" || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(?:\/[^\s]*)?$/.test(url) ||
        new URL(url).pathname.split("/").filter(Boolean).length < 2) {
      throw Error("请检查第 " + (i + 1) + " 个项目的标题、技术栈和 GitHub 仓库链接");
    }
    return { title: title.trim(), stack: stack.trim(), url };
  });
  return { name, bio, about, github, bilibili, qq, email, projects: links };
}

function template(render, page, js, css) {
  const { article, profile } = page;
  const prefix = article ? "../" : "./";
  const title = escape(article ? article.title + " · " + profile.name : (page.archive ? "归档 · " : "") + profile.name);
  const description = escape(article ? article.category + " · " + article.title :
    page.archive ? profile.name + " · 按年月浏览全部文章" : profile.bio || profile.name + " · 代码笔记");
  // HTML already contains the complete article. Only metadata is needed for hydration.
  const data = JSON.stringify(page, (key, value) => key === "html" ? undefined : value)
    .replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:type" content="${article ? "article" : "website"}">
<link rel="icon" type="image/svg+xml" href="${prefix}favicon.svg">
<script>${theme}${article || page.archive ? "" : opening}</script>
<link rel="stylesheet" href="${prefix}${css}">
<noscript><style>.opening,.tools,.page-rail,.categories,.paging,.snippet button,.floating-knot,[data-anchor]{display:none!important}.front .hero-grid,.front .project-grid,.front .profile-grid{grid-template-columns:1fr}.front .chapter{min-height:auto}</style></noscript>
</head>
<body>
<div id="app">${render(page)}</div>
<script id="page" type="application/json">${data}</script>
<script defer src="${prefix}${js}"></script>
</body>
</html>\n`;
}

function copyImage(key, dir) {
  let source = join(root, "public", "images");
  for (const part of key.split("/")) {
    source = join(source, part);
    if (!existsSync(source) || lstatSync(source).isSymbolicLink()) throw Error("找不到插图或不支持符号链接 " + key);
  }
  const dest = join(dir, "images", key);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(source, dest);
}

export async function buildSite({ demo = false } = {}) {
  const profile = readProfile();
  const entries = readPosts(join(root, demo ? "examples" : "posts"));
  const posts = entries.map(p => p.entry);
  const output = join(root, demo ? "demo-dist" : "dist");
  const tmp = mkdtempSync(join(root, ".build-"));
  const dir = join(tmp, "site");
  mkdirSync(join(dir, "posts"), { recursive: true });
  try {
    const common = { absWorkingDir: root, bundle: true, jsx: "automatic", legalComments: "none",
      define: { "process.env.NODE_ENV": '"production"' } };
    const [client] = await Promise.all([
      build({ ...common, entryPoints: ["app/entry.tsx"], format: "iife", target: "es2021",
        entryNames: "app-[hash]", outdir: dir, minify: true, write: false }),
      build({ ...common, entryPoints: ["app/render.tsx"], outfile: join(tmp, "render.mjs"),
        format: "esm", platform: "node", packages: "external", target: "node24" }),
    ]);
    const { render } = await import(pathToFileURL(join(tmp, "render.mjs")).href);
    for (const file of client.outputFiles) writeFileSync(file.path, file.contents);
    const asset = suffix => basename(client.outputFiles.find(f => f.path.endsWith(suffix)).path);
    const js = asset(".js"), css = asset(".css");
    for (const f of ["avatar.jpg", "favicon.svg"]) copyFileSync(join(root,"public", f), join(dir, f));
    const licenses = ["react", "react-dom", "scheduler", "lucide-react"].map(pkg =>
      pkg + "\n" + text("node_modules/" + pkg + "/LICENSE")).join("\n\n");
    writeFileSync(join(dir, "LICENSES.txt"), licenses);
    const search = JSON.stringify(Object.fromEntries(entries.map(p => [p.entry.id, p.body])));
    const searchFile = "search-" + createHash("sha256").update(search).digest("hex").slice(0,12) + ".json";
    writeFileSync(join(dir, searchFile), search);
    const page = { profile, posts, searchFile, demo };
    writeFileSync(join(dir, "index.html"), template(render, page, js, css));
    writeFileSync(join(dir, "archive.html"), template(render, { ...page, archive: true }, js, css));
    for (const { entry, html, headings, body, images } of entries) {
      for (const key of images) copyImage(key, dir);
      const data = { ...page, article: { ...entry, html, headings } };
      writeFileSync(join(dir, "posts", entry.id + ".html"), template(render, data, js, css));
      writeFileSync(join(dir, "posts", entry.id + ".md"), "# " + entry.title + "\n\n" + body.replaceAll("../public/images/", "../images/") + "\n");
    }
    writeFileSync(join(dir, ".nojekyll"), "");
    // Both targets are fixed, generated folders next to package.json.
    if (existsSync(output)) {
      if (lstatSync(output).isSymbolicLink()) throw Error("输出目录不能是符号链接");
      renameSync(output, join(tmp, "previous"));
    }
    try { renameSync(dir, output); }
    catch (error) {
      if (existsSync(join(tmp, "previous"))) renameSync(join(tmp, "previous"), output);
      throw error;
    }
    console.log("CHIKE · " + posts.length + " 篇" + (demo ? "示例" : "文章") + " → " + basename(output));
    return output;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename)
  await buildSite({ demo: process.argv.includes("--demo") });
