import { readdirSync, readFileSync } from "node:fs";
import { join, basename } from "node:path";
import MarkdownIt from "markdown-it";
import hljs from "highlight.js";
import { parse } from "yaml";

const md = new MarkdownIt({ html: false, linkify: true });
const escape = md.utils.escapeHtml;
const imagePattern = /^(?:\.\.\/public\/images\/|\.\/images\/|\/images\/|images\/)([^?#]+)$/;
const link = md.renderer.rules.link_open;
md.renderer.rules.link_open = (tokens, i, options, env, self) => {
  const href = tokens[i].attrGet("href");
  if (/^https?:\/\//i.test(href)) {
    tokens[i].attrSet("target", "_blank");
    tokens[i].attrSet("rel", "noopener noreferrer");
  } else if (/^(\.\/)?[^/]+\.md(#.*)?$/i.test(href)) {
    tokens[i].attrSet("href", href.replace(/\.md(?=#|$)/i, ".html"));
  }
  return link ? link(tokens, i, options, env, self) : self.renderToken(tokens, i, options);
};
const image = md.renderer.rules.image;
md.renderer.rules.image = (tokens, i, options, env, self) => {
  const src = tokens[i].attrGet("src");
  const match = src.match(imagePattern);
  if (match) {
    const key = decodeURIComponent(match[1]);
    if (key.split("/").some(x => !x || x.startsWith(".") || /[\\:]/.test(x)) ||
        !/\.(png|jpe?g|gif|webp|avif)$/i.test(key)) {
      throw Error("无效的插图路径 " + key);
    }
    env.images.add(key);
    tokens[i].attrSet("src", "../images/" + key.split("/").map(encodeURIComponent).join("/"));
  } else if (!/^https:\/\//i.test(src)) {
    throw Error("插图请放在 public/images，引用 ../public/images/文件名，或使用 HTTPS 图片");
  }
  tokens[i].attrSet("loading", "lazy");
  tokens[i].attrSet("decoding", "async");
  tokens[i].attrSet("referrerpolicy", "no-referrer");
  return image(tokens, i, options, env, self);
};

function snippet(tokens, i) {
  const token = tokens[i];
  const lang = (token.info.trim().split(/\s+/)[0] || "").slice(0, 40);
  const code = token.content.replace(/\n$/, "");
  const html = lang && hljs.getLanguage(lang)
    ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
    : escape(code);
  return '<div class="snippet"><header><span>' + escape(lang || "Code") +
    '</span><button type="button" aria-label="复制代码" data-copy>' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"></rect><path d="M15 5V3H3V15H5"></path></svg>' +
    '<span aria-live="polite">复制</span></button></header><pre tabindex="0"><code>' +
    html + '</code></pre></div>\n';
}
md.renderer.rules.fence = md.renderer.rules.code_block = snippet;
md.renderer.rules.table_open = () => '<div class="table-scroll"><table>';
md.renderer.rules.table_close = () => '</table></div>\n';

export function validId(id) {
  return /^[a-z0-9\u4e00-\u9fff][a-z0-9_\u4e00-\u9fff-]{0,99}$/i.test(id) &&
    !/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(id);
}

export function parsePost(file, raw, { preview = false } = {}) {
  const source = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const header = source.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!header) throw Error("文件顶部缺少由两行 --- 包围的文章信息");
  const meta = parse(header[1], { maxAliasCount: 0 });
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) throw Error("无法读取文章信息");
  for (const key of Object.keys(meta)) {
    if (!["title", "date", "category", "draft"].includes(key)) throw Error("未知字段 " + key);
  }
  if (meta.draft !== undefined && typeof meta.draft !== "boolean") throw Error("draft 只能填 true 或 false");
  if (meta.draft && !preview) return null;
  const id = basename(file).replace(/\.md$/i, "");
  if (!validId(id)) throw Error("文件名请用中英文、数字、短横线或下划线，首字符用中英文或数字");
  const title = typeof meta.title === "string" && meta.title.trim();
  const category = typeof meta.category === "string" && meta.category.trim();
  const date = meta.date;
  if (!title || title.length > 150) throw Error("请填写 title，最长 150 字");
  if (!category || category === "全部" || category.length > 24) throw Error("请填写 category，最长 24 字，避开“全部”");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date) throw Error("date 应为有效日期，格式 YYYY-MM-DD");
  const body = source.slice(header[0].length).trim();
  if (!body) throw Error("请填写正文");
  const env = { images: new Set() };
  const tokens = md.parse(body, env);
  const headings = [];
  for (const [i, token] of tokens.entries()) {
    if (token.type !== "heading_open") continue;
    const level = Math.max(2, Number(token.tag[1]));
    const text = tokens[i + 1].children.map(child => child.content).join("").trim();
    const anchor = "section-" + (headings.length + 1);
    token.attrSet("id", anchor);
    token.tag = tokens[i + 2].tag = "h" + level;
    headings.push({ id: anchor, level, text });
  }
  const html = md.renderer.render(tokens, md.options, env);
  const minutes = Math.max(1, Math.ceil(body.length / 290));
  return { entry: { id, title, category, date, minutes }, html, headings,
    images: [...env.images], body, draft: !!meta.draft };
}

export function readPosts(dir, options) {
  const posts = [];
  const ids = new Set();
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const file = item.name;
    if (!item.isFile() || /^[._]/.test(file) || !/\.md$/i.test(file) || /\.draft\.md$/i.test(file)) continue;
    try {
      const post = parsePost(file, readFileSync(join(dir, file), "utf8"), options);
      if (!post) continue;
      const key = post.entry.id.toLowerCase();
      if (ids.has(key)) throw Error("文件名大小写重复");
      ids.add(key);
      posts.push(post);
    } catch (err) {
      throw Error(file + " — " + err.message);
    }
  }
  return posts.sort((a,b) => b.entry.date.localeCompare(a.entry.date) || a.entry.id.localeCompare(b.entry.id, "en"));
}
