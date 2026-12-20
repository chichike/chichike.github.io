import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readPosts } from "../scripts/content.mjs";

const dist = file => readFileSync(join("dist", file), "utf8");
const html = dist("index.html");
const page = JSON.parse(html.match(/<script id="page" type="application\/json">(.*?)<\/script>/s)[1]);
const cover = html.match(/<section [^>]*id="home".*?<\/section>/s)[0];
const about = html.match(/<section [^>]*id="about".*?<\/section>/s)[0];
assert.equal(page.demo, false);
assert.doesNotMatch(cover, /data-lobe|mailto:/);
assert.equal(cover.includes('class="motto"'), !!page.profile.bio);
const contacts = ["github", "bilibili", "qq", "email"].filter(key => page.profile[key]);
assert.equal((about.match(/data-lobe=/g) || []).length, contacts.length);
assert.doesNotMatch(html, /href="[^"]*\/admin|\/api\/public/);
for (const asset of html.matchAll(/(?:src|href)="\.\/(app-[A-Z0-9]+\.(js|css))"/g))
  assert.ok(dist(asset[1]).length > 0);
const posts = readPosts("posts");
assert.deepEqual(page.posts, posts.map(post => post.entry));
const expected = posts.map(post => post.entry.id).sort();
assert.deepEqual(Object.keys(JSON.parse(dist(page.searchFile))).sort(), expected);
const files = readdirSync("dist/posts").sort();
assert.deepEqual(files, expected.flatMap(id => [id + ".html", id + ".md"]).sort());
for (const id of expected) assert.match(dist("posts/" + id + ".html"), /class="prose"/);
console.log("Verified cover, contact placement and", posts.length, "published posts.");
