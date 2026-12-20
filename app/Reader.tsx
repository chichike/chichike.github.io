import { useEffect, useRef, useState } from "react";
import { Archive, BookOpen, CalendarDays, Clock3, Download, ArrowLeft, List } from "lucide-react";
import type { Article } from "./book";

export function Empty({ text }: { text: string }) {
  return <div className="empty"><BookOpen size={30}/><p>{text}</p></div>;
}

function Body({ html }: { html: string }) {
  const prose = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = prose.current!;
    const timers = new Map<HTMLButtonElement, number>();
    async function copy(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const button = e.target.closest<HTMLButtonElement>("[data-copy]");
      const code = button?.closest(".snippet")?.querySelector("code");
      if (!button || !code) return;
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent || "");
        copied = true;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        try { copied = document.execCommand("copy"); } catch {}
        if (copied) selection?.removeAllRanges();
      }
      const label = button.querySelector("span")!;
      label.textContent = copied ? "已复制" : "请手动复制";
      clearTimeout(timers.get(button));
      timers.set(button, window.setTimeout(() => {
        label.textContent = "复制";
        timers.delete(button);
      }, 2000));
    }
    container.addEventListener("click", copy);
    return () => {
      container.removeEventListener("click", copy);
      timers.forEach(id => clearTimeout(id));
    };
  }, []);
  return <div ref={prose} className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Reader({ article }: { article: Article }) {
  const [progress, setProgress] = useState(0);
  const [fromArchive, setFromArchive] = useState(false);
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    try {
      const source = new URL(document.referrer);
      setFromArchive(source.origin === location.origin && source.pathname.endsWith("/archive.html"));
    } catch {}
    const read = () => setProgress(Math.min(1, Math.max(0, scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight))));
    read();
    window.addEventListener("scroll", read, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, []);
  return (
    <article className="read sheet">
      <div className="progress" style={{ transform: "scaleX(" + progress + ")" }} />
      <div className="reading-tools">
        <a href={fromArchive ? "../archive.html#month-" + article.date.slice(0, 7) : "../index.html#/posts"}>
          <ArrowLeft />{fromArchive ? "归档" : "文章"}
        </a>
      </div>
      <h1>{article.title}</h1>
      <div className="meta">
        <span className="kind">{article.category}</span><i />
        <time dateTime={article.date}><CalendarDays />{article.date.replaceAll("-", ".")}</time>
        <span><Clock3 />{article.minutes} 分钟</span>
      </div>
      {article.headings.length > 1 && (
        <details className="contents" ref={details}>
          <summary><List />目录</summary>
          {article.headings.map(h => (
            <a href={"#" + h.id} key={h.id} style={{ paddingLeft: (h.level - 2) * 14 }}
               onClick={() => { if (details.current) details.current.open = false; }}>
              {h.text}
            </a>
          ))}
        </details>
      )}
      <Body html={article.html} />
      <div className="after">
        <a href={"../archive.html#month-" + article.date.slice(0, 7)}><Archive />按月归档</a>
        <a href={"./" + encodeURIComponent(article.id) + ".md"} download={article.id + ".md"}>
          <Download />导出文章
        </a>
      </div>
    </article>
  );
}
