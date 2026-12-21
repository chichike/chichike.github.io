import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { Appearance, useAppearance } from "./Appearance";
import { articleUrl, type Entry, type Page, type Project } from "./book";
import { chapters, PageLinks, useChapters } from "./Flow";
import Archive from "./Archive";
import { Landing, Mark, Opening, Personal } from "./Identity";
import Knot from "./Knot";
import { Empty, Reader } from "./Reader";

type ResultsProps = {
  posts: Entry[];
  searchFile: string;
  close: () => void;
  base: string;
};

function Results({ posts, searchFile, close, base }: ResultsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<Record<string, string> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const node = dialog.current!;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    node.querySelector("input")?.focus();
    const controller = new AbortController();
    if (posts.length) {
      fetch(base + searchFile, { signal: controller.signal })
        .then(r => {
          if (!r.ok) throw Error("search");
          return r.json();
        })
        .then(setIndex)
        .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    }
    return () => {
      document.body.style.overflow = old;
      node.close();
      controller.abort();
    };
  }, [base, searchFile, posts.length]);
  const term = query.trim().toLowerCase();
  const matches = posts.filter(p =>
    [p.title, p.category, index?.[p.id]].join(" ").toLowerCase().includes(term));
  const href = (post: Entry) => base + articleUrl(post.id).slice(2);
  return (
    <dialog ref={dialog} aria-label="搜索文章"
      onCancel={close} onClick={e => { if (e.target === dialog.current) close(); }}>
      <div className="modal-body">
        <div className="modal-header">
          <h2>搜索文章</h2>
          <button aria-label="关闭" className="icon" onClick={close}><X /></button>
        </div>
        <div className="search-field">
          <Search />
          <input type="search" aria-label="输入标题、分类或正文内容" placeholder="输入标题、分类或正文内容"
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && matches[0]) {
                location.assign(href(matches[0]));
                close();
              }
            }} />
        </div>
        {failed && <small>正文索引暂时不可用，仍可搜标题和分类。</small>}
        <div className="result-list">
          {matches.map(p => (
            <a key={p.id} href={href(p)} onClick={close}>
              <h3>{p.title}</h3>
              <small>{p.category} · {p.date}</small>
            </a>
          ))}
          {!matches.length && <Empty text={!posts.length ? "暂无文章" :
            !index && !failed ? "正在搜索…" : "没有找到匹配的文章"} />}
        </div>
      </div>
    </dialog>
  );
}

function PostList({ posts }: { posts: Entry[] }) {
  const [category, select] = useState("全部");
  const [page, setPage] = useState(0);
  const categories = [...new Set(["全部", ...posts.map(p => p.category)])];
  const shown = posts.filter(p => category === "全部" || category === p.category);
  const size = 5;
  return (
    <section id="posts" className="chapter latest" aria-label="文章">
      <div className="post-knot" data-anchor="" aria-hidden="true" />
      <div className="post-content">
        <div className="post-heading">
          <h2>文章<span className="dot" /></h2>
          <a className="all-posts" href="./archive.html">全部归档<ArrowUpRight /></a>
        </div>
        {posts.length > 0 && (
          <div className="categories" aria-label="文章分类">
            {categories.map(k => (
              <button key={k} className={k === category ? "selected" : ""}
                aria-pressed={k === category} onClick={() => { select(k); setPage(0); }}>
                {k}
              </button>
            ))}
          </div>
        )}
        {shown.length ? (
          <div className="rows">
            {shown.slice(page * size, (page + 1) * size).map(p => (
              <article className="row" key={p.id}>
                <a href={articleUrl(p.id)}>
                  <time dateTime={p.date}>{p.date.replaceAll("-", ".")}</time>
                  <h3>{p.title}</h3>
                  <span className="language">{p.category}</span>
                </a>
              </article>
            ))}
          </div>
        ) : <Empty text="暂无文章" />}
        <PageLinks current={page} count={Math.ceil(shown.length / size)} select={setPage} />
      </div>
    </section>
  );
}

function Projects({ items }: { items: Project[] }) {
  const [page, setPage] = useState(0);
  const size = 3;
  const start = page * size;
  return (
    <section id="projects" className="chapter projects" aria-label="项目">
      <div className="project-grid">
        <div className="project-content">
          <div className="post-heading">
            <h2>项目<span className="dot" /></h2>
          </div>
          <div className="project-list">
            {items.slice(start, start + size).map((item, i) => (
              <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer">
                <span className="project-number" aria-hidden="true">{String(start + i + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.title}</h3>
                  {item.stack && <p>{item.stack}</p>}
                </div>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
          {!items.length && <Empty text="暂无项目" />}
          <PageLinks current={page} count={Math.ceil(items.length / size)} select={setPage} />
        </div>
        <div className="project-knot" data-anchor="" aria-hidden="true" />
      </div>
    </section>
  );
}

export default function Journal({ profile, posts, article, archive, searchFile, demo }: Page) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const appearance = useAppearance();
  const front = !archive && !article;
  const chapter = useChapters(front);
  const active = archive ? "archive" : article ? "posts" : chapter;
  const base = article ? "../" : "./";
  const chapterHref = (key: string) => (front ? "" : base + "index.html") + "#/" + key;
  useEffect(() => {
    const sync = () => {
      setSearch(false);
      setMenu(false);
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenu(false);
        setSearch(true);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  return (
    <div className={"journal " + (front ? "front" : archive ? "inner collection" : "inner")}>
      {front && <Opening name={profile.name} />}
      <div className="atmosphere" aria-hidden="true" />
      {front && (
        <>
          <div className="floating-knot" aria-hidden="true">
            <Knot night={appearance.dark} />
          </div>
          <div className="page-rail" aria-label="浏览进度">
            {chapters.map(([key, label], i) => (
              <a key={key} title={label} aria-label={"前往" + label} href={chapterHref(key)}
                aria-current={key === active ? "step" : undefined} onClick={() => setMenu(false)}>
                <span>{String(i + 1).padStart(2, "0")}</span><i />
              </a>
            ))}
          </div>
        </>
      )}
      <div className={"mast" + (front ? "" : " scrolled")}>
        <header className="bar wrap">
          <a className="brand" href={chapterHref("home")} aria-label="回到博客首页" onClick={() => setMenu(false)}>
            <Mark />
            {demo && <small>示例</small>}
          </a>
          <nav className={menu ? "open" : ""} aria-label="主导航">
            {chapters.map(([key, label]) => (
              <a key={key} href={chapterHref(key)} aria-current={key === active ? "page" : undefined}
                onClick={() => setMenu(false)}>{label}</a>
            ))}
            <a className="archive-link" href={base + "archive.html"}
               aria-current={active === "archive" ? "page" : undefined}
               onClick={() => setMenu(false)}>归档<ArrowUpRight aria-hidden="true" /></a>
          </nav>
          <div className="tools">
            <button className="icon" aria-label="搜索文章" title="搜索文章 (Ctrl / ⌘ K)"
              onClick={() => { setMenu(false); setSearch(true); }}><Search /></button>
            <Appearance preference={appearance.preference} change={appearance.change} />
            <button className="icon nav-trigger" aria-label="菜单" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </header>
      </div>
      <main className="wrap" onClick={() => menu && setMenu(false)}>
        {article ? <Reader article={article} /> : archive ? <Archive posts={posts} night={appearance.dark} /> : (
          <>
            <Landing info={profile} />
            <PostList posts={posts} />
            <Projects items={profile.projects} />
            <Personal info={profile} />
          </>
        )}
      </main>
      {!front && <footer className="wrap foot">
        <a href={chapterHref("home")}><Mark />{profile.name}</a>
        <a href={chapterHref("home")}>回到首页</a>
      </footer>}
      {search && <Results posts={posts} searchFile={searchFile} base={base} close={() => setSearch(false)} />}
    </div>
  );
}
