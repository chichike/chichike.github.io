import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readPosts } from "../scripts/content.mjs";

const demo = process.argv.includes("--demo");
const output = demo ? "demo-dist" : "dist";
const dist = file => readFileSync(join(output, file), "utf8");
const html = dist("index.html");
const page = JSON.parse(html.match(/<script id="page" type="application\/json">(.*?)<\/script>/s)[1]);
const cover = html.match(/<section [^>]*id="home".*?<\/section>/s)[0];
const about = html.match(/<section [^>]*id="about".*?<\/section>/s)[0];
const archive = dist("archive.html");
assert.match(archive, /<title>归档 · /);
assert.match(archive, /class="archive-link" href="\.\/archive.html" aria-current="page"/);
assert.doesNotMatch(archive, /class="floating-knot"|class="page-rail"|class="opening"/);
assert.deepEqual([...html.matchAll(/<section [^>]*id="(\w+)"/g)].map(m => m[1]), ["home","posts","projects","about"]);
const projects = html.match(/<section [^>]*id="projects".*?<\/section>/s)[0];
assert.match(archive, /href="\.\/index.html#\/projects"/);
assert.equal((projects.match(/href="https:\/\/github.com\//g) || []).length, Math.min(3, page.profile.projects.length));
assert.doesNotMatch(projects, /data-lobe|mailto:/);
assert.match(html, /href="\.\/archive.html"/);
assert.match(about, /href="#\/home">回到首页/);
assert.doesNotMatch(html, /href="#\/archive"/);
assert.equal(page.demo, demo);
assert.doesNotMatch(cover, /data-lobe|mailto:/);
assert.equal(cover.includes('class="motto"'), !!page.profile.bio);
const contacts = ["github", "bilibili", "qq", "email"].filter(key => page.profile[key]);
assert.equal((about.match(/data-lobe=/g) || []).length, contacts.length);
assert.doesNotMatch(html, /href="[^"]*\/admin|\/api\/public/);
for (const asset of html.matchAll(/(?:src|href)="\.\/(app-[A-Z0-9]+\.(js|css))"/g))
  assert.ok(dist(asset[1]).length > 0);
const posts = readPosts(demo ? "examples" : "posts");
assert.deepEqual(page.posts, posts.map(post => post.entry));
const expected = posts.map(post => post.entry.id).sort();
assert.deepEqual(Object.keys(JSON.parse(dist(page.searchFile))).sort(), expected);
const files = readdirSync(join(output, "posts")).sort();
assert.deepEqual(files, expected.flatMap(id => [id + ".html", id + ".md"]).sort());
for (const { entry: { id, date } } of posts) {
  const month = "month-" + date.slice(0, 7);
  assert.ok(archive.includes('id="' + month + '"'));
  assert.ok(archive.includes('href="./posts/' + encodeURIComponent(id) + '.html"'));
  const article = dist("posts/" + id + ".html");
  assert.match(article, /class="prose"/);
  assert.match(article, /href="\.\.\/index.html#\/projects"/);
  assert.ok(article.includes('href="../archive.html#' + month + '"'));
}
console.log("Verified cover, contacts, archive and", posts.length, demo ? "sample posts." : "published posts.");
