import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { articleUrl, type Entry } from "./book";
import Knot from "./Knot";
import { Empty } from "./Reader";

export default function Archive({ posts, night }: { posts: Entry[]; night: boolean }) {
  // The generator already orders posts from newest to oldest. Preserve that order
  // so each month can be linked directly, even with JavaScript turned off.
  const months = new Map<string, Entry[]>();
  for (const post of posts) {
    const month = post.date.slice(0, 7);
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(post);
  }
  const years = [...new Set([...months.keys()].map(key => key.slice(0, 4)))];
  return (
    <section className="archive" aria-labelledby="archive-title">
      <header className="archive-head">
        <div>
          <h1 id="archive-title">归档<span className="dot" /></h1>
          <span className="archive-total">{posts.length} 篇文章</span>
        </div>
        <div className="archive-symbol" aria-hidden="true">
          <Knot night={night} />
        </div>
      </header>
      {years.length > 1 && (
        <div className="archive-years" aria-label="按年份跳转">
          {years.map(year => <a key={year} href={"#year-" + year}>{year}</a>)}
        </div>
      )}
      {[...months].map(([key, entries], i, all) => {
        const [year, month] = key.split("-");
        const firstInYear = !i || !all[i - 1][0].startsWith(year);
        return (
          <section key={key} className="archive-month" id={"month-" + key} aria-label={year + " 年 " + month + " 月"}>
            <h2 id={firstInYear ? "year-" + year : undefined}>
              <a href={"#month-" + key}>{year}<span>.</span>{month}</a>
            </h2>
            <div className="timeline">
              {entries.map(post => (
                <a key={post.id} href={articleUrl(post.id)}>
                  <time dateTime={post.date}>{post.date.slice(-2)}</time>
                  <strong>{post.title}</strong>
                  <span className="language">{post.category}</span>
                  <ArrowUpRight aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        );
      })}
      {!posts.length && <Empty text="暂无归档" />}
      <a className="archive-return" href="./index.html#/posts"><ArrowLeft />返回文章</a>
    </section>
  );
}
