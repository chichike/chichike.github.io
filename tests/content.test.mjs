import test from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parsePost, readPosts } from "../scripts/content.mjs";

const sample = `---
title: "GPIO 引脚"
category: STM32
date: 2026-02-26
---

## 输出

\`\`\`c
int value = 1;
\`\`\`

## 对照

| 位 | 含义 |
| --- | --- |
| 1 | 高 |

![引脚](../public/images/pin.png)
[同目录](./other.md)
`;
test("识别标题、目录、表格、图片、文章链接和代码高亮", () => {
  const p = parsePost("GPIO-引脚.md", "\ufeff" + sample.replaceAll("\n", "\r\n"));
  assert.equal(p.entry.id, "GPIO-引脚");
  assert.equal(p.entry.title, "GPIO 引脚");
  assert.equal(p.headings.length, 2);
  assert.match(p.html, /<table>/);
  assert.match(p.html, /hljs-/);
  assert.match(p.html, /href="\.\/other.html"/);
  assert.deepEqual(p.images, ["pin.png"]);
});
test("正文 HTML、危险链接和未知代码语言均安全显示", () => {
  const html = parsePost("a.md", sample + '\n<script>alert(1)</script>\n\n[x](javascript:alert(1))\n\n```unknown\n<b>\n```').html;
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes('href="javascript:'));
  assert.match(html, /&lt;b&gt;/);
  assert.throws(() => parsePost("b.md", sample.replace("pin.png", "../secret.png")));
});
test("发现错误日期、草稿标记拼写错误及路径异常时停止发布", () => {
  assert.throws(() => parsePost("test.md", sample.replace("02-26", "02-31")), /date/);
  assert.throws(() => parsePost("test.md", sample.replace("category:", "drat: true\ncategory:")), /drat/);
  assert.throws(() => parsePost("test.md", sample.replace("category:", 'draft: "true"\ncategory:')), /draft/);
  assert.throws(() => parsePost("..md", sample));
});
test("按时间排序，只保留已发布 Markdown", () => {
  const folder = mkdtempSync(join(tmpdir(), "chike-test-"));
  try {
    for (const f of ["one.md", "_private.md", ".hidden.md", "private.draft.md", "notes.txt"]) {
      writeFileSync(join(folder, f), sample);
    }
    writeFileSync(join(folder, "draft.md"), sample.replace("category:", "draft: true\ncategory:"));
    writeFileSync(join(folder, "two.md"), sample.replace("02-26", "02-27"));
    assert.deepEqual(readPosts(folder).map(p => p.entry.id), ["two", "one"]);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
