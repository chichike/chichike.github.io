import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { createInterface } from "node:readline/promises";
import { validId } from "./content.mjs";

const dir = resolve(import.meta.dirname, "../drafts");
const rl = createInterface({ input: process.stdin, output: process.stdout });
const id = process.argv[2] || (await rl.question("文件名（如 gpio，不含 .md）  ")).trim();
rl.close();
if (!validId(id)) throw Error("文件名请用中英文、数字、短横线或下划线，首字符用中英文或数字");
const path = join(dir, id + ".md");
mkdirSync(dir, { recursive: true });
const date = new Intl.DateTimeFormat("sv-SE", { timeZone:"Asia/Shanghai" }).format(new Date());
const content = `---
title: "${id}"
date: ${date}
category: 代码
---

在这里写正文。

## 代码

\`\`\`c

\`\`\`
`;
try { writeFileSync(path, content, { flag: "wx" }); }
catch (err) {
  if (err.code === "EEXIST") throw Error("草稿已存在，保留原文件 " + path);
  throw err;
}
console.log("已新建本地草稿 " + path + "\n完成后移到 posts 目录，再预览和提交。");
