"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { articleUrl, type Entry } from "./book";
import { Empty } from "./Reader";

export const chapters = [
  ["home", "首页"],
  ["posts", "文章"],
  ["archive", "归档"],
  ["about", "关于"],
] as const;
export const indexOfChapter = (key: string) =>
  chapters.findIndex(([id]) => id === key);
export function scrollToChapter(id: string, animate = true) {
  const target = document.getElementById(id);
  if (!target) return;
  const smooth =
    animate && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: Math.round(target.getBoundingClientRect().top + scrollY),
    behavior: smooth ? "smooth" : "instant",
  });
}
const matchSection = () => location.hash.replace(/^#\/?/, "") || "home";

// Native scrolling stays available for touch, the scrollbar and oversized sections.
// A discrete wheel gesture advances a single chapter, including trackpad momentum.
export function useChapters(visible: boolean, route: string) {
  const [active, setActive] = useState("home");

  useEffect(() => {
    if (!visible) return;
    const blocks = chapters.map(([key]) => document.getElementById(key)!);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(pointer:coarse)");
    let tracking = 0,
      measure = 0,
      initialFrame = 0,
      live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastWheel = -1000,
      lastJump = -1000,
      lastDirection = 0,
      accumulated = 0,
      init = true;
    const offsets = () =>
      blocks.map((el) => Math.round(el.getBoundingClientRect().top + scrollY));
    const stage = document.querySelector<HTMLDivElement>(".floating-knot")!;
    const body = stage.closest<HTMLElement>(".journal")!;
    const anchors = blocks.map(
      (b) => b.querySelector<HTMLElement>("[data-anchor]")!,
    );
    let tops: number[] = [];
    let positions: { x: number; y: number; side: number }[] = [];
    let painted = -1,
      launch = false;
    function read() {
      if (!live) return;
      tops = offsets();
      positions = anchors.map((el, i) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.x + r.width * 0.5,
          y: r.top + scrollY - tops[i] + r.height * 0.5,
          side: r.width,
        };
      });
      draw();
    }
    function draw() {
      if (!live || !positions.length) return;
      const y = Math.max(0, scrollY);
      let i = 0;
      while (i < 3 && y >= tops[i + 1] - 1) i++;
      const delta = y - tops[i];
      const distance = i < 3 ? tops[i + 1] - tops[i] : blocks[i].offsetHeight;
      const h = Math.min(distance, innerHeight);
      const extra = Math.max(0, distance - h);
      const blend = i === 3 ? 0 : Math.max(0, Math.min(1, (delta - extra) / h));
      const nearest = blend > 0.47 ? i + 1 : i;
      const t = reduce.matches
        ? Number(blend > 0.47)
        : blend * blend * (3 - 2 * blend);
      const start = positions[i],
        end = positions[Math.min(i + 1, 3)];
      const lerp = (a: number, b: number) => a + (b - a) * t;
      const angle = [5, 87, 184, 288];
      const x = lerp(start.x, end.x),
        top = lerp(start.y - Math.min(delta, extra), end.y);
      const transfer = 4 * t * (1 - t);
      const scale =
        (lerp(start.side, end.side) / Math.max(1, stage.clientWidth)) *
        (1 - 0.45 * transfer);
      stage.style.transform =
        "translate3d(" +
        x +
        "px," +
        top +
        "px,0) translate(-50%,-50%) rotate(" +
        lerp(angle[i], angle[Math.min(i + 1, 3)]) +
        "deg) scale(" +
        scale +
        ")";
      stage.style.opacity = String(1 - 0.66 * transfer);
      if (painted !== nearest) {
        painted = nearest;
        setActive(chapters[nearest][0]);
        body.dataset.phase = chapters[nearest][0];
      }
    }
    function onScroll() {
      if (!tracking)
        tracking = requestAnimationFrame(() => {
          tracking = 0;
          draw();
        });
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!live || init || painted < 0 || indexOfChapter(matchSection()) < 0)
          return;

        const id = chapters[painted][0];
        if (matchSection() !== id) {
          history.replaceState(null, "", "#/" + id);
        }
      }, 170);
    }
    const navigate = (n: number) => {
      const j = Math.min(3, Math.max(0, n));
      if (n !== j) return;
      lastJump = performance.now();
      scrollToChapter(chapters[j][0]);
    };
    function wheel(e: WheelEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
        !e.cancelable ||
        document.querySelector("dialog[open]") ||
        init ||
        (e.target instanceof Element &&
          e.target.closest("textarea,input,select,.modes"))
      )
        return;
      const now = performance.now(),
        direction = Math.sign(e.deltaY),
        gap = now - lastWheel;
      if (gap > 165 || direction !== lastDirection) accumulated = 0;
      const same = direction === lastDirection;
      lastWheel = now;
      lastDirection = direction;
      const index = Math.max(0, painted);
      const item = blocks[index].getBoundingClientRect();
      if (
        now - lastJump < (reduce.matches ? 180 : 520) ||
        (same && gap < 115 && now - lastJump < 1100)
      ) {
        e.preventDefault();
        return;
      }
      if (item.height > innerHeight + 3) {
        const remain = direction > 0 ? item.bottom - innerHeight : -item.top;
        if (remain > 3) {
          e.preventDefault();
          const pixels = Math.abs(e.deltaY) * (e.deltaMode ? 32 : 1);
          window.scrollBy({
            top: direction * Math.min(remain, pixels),
            behavior: "instant",
          });
          return;
        }
      }
      e.preventDefault();
      accumulated += Math.abs(e.deltaY) * (e.deltaMode ? 32 : 1);
      if (accumulated < 18) return;
      accumulated = 0;
      navigate(index + direction);
    }
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof Element &&
          e.target.closest("input,textarea,select,[contenteditable],.modes"))
      )
        return;
      const cur = Math.max(0, painted);
      let index = -1;
      if (e.key === "Home") index = 0;
      else if (e.key === "End") index = 3;
      else if (blocks[cur].offsetHeight <= innerHeight + 3) {
        if (e.key === "PageDown" || e.key === "ArrowDown") index = cur + 1;
        if (e.key === "PageUp" || e.key === "ArrowUp") index = cur - 1;
      }
      if (index >= 0 && index < 4) {
        e.preventDefault();
        navigate(index);
      }
    }
    function layout() {
      if (measure) return;
      measure = requestAnimationFrame(() => {
        measure = 0;
        read();
      });
    }
    function resize() {
      const stay = painted;
      const aligned = Math.abs(scrollY - tops[stay]) <= 3;
      read();
      if (aligned && stay >= 0) scrollToChapter(chapters[stay][0], false);
    }
    const resizeObserver = new ResizeObserver(layout);
    blocks.forEach((b) => resizeObserver.observe(b));
    anchors.forEach((a) => resizeObserver.observe(a));
    body
      .querySelectorAll(".hero-grid,.post-content,.archive-grid,.profile-grid")
      .forEach((el) => resizeObserver.observe(el));
    const touch = () =>
      document.documentElement.classList.toggle(
        "snap-touch",
        small.matches && !reduce.matches,
      );
    touch();
    initialFrame = requestAnimationFrame(() => {
      if (!live) return;
      read();
      const key = matchSection();
      if (indexOfChapter(key) !== -1) scrollToChapter(key, false);
      read();
      init = false;
      launch = true;
    });
    function ready() {
      if (launch) layout();
    }
    document.fonts?.ready.then(ready);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    reduce.addEventListener("change", touch);
    return () => {
      live = false;
      launch = false;
      cancelAnimationFrame(tracking);
      cancelAnimationFrame(measure);
      cancelAnimationFrame(initialFrame);
      clearTimeout(timer);
      resizeObserver.disconnect();
      document.documentElement.classList.remove("snap-touch");
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      reduce.removeEventListener("change", touch);
    };
  }, [visible]);
  useEffect(() => {
    if (!visible) return;
    const jump = requestAnimationFrame(() => {
      if (matchSection() === route) scrollToChapter(route, true);
    });
    return () => cancelAnimationFrame(jump);
  }, [visible, route]);
  function go(key: string) {
    if (visible && route === key) scrollToChapter(key);
  }
  return { active, go };
}

export function PageLinks({
  current,
  count,
  select,
}: {
  current: number;
  count: number;
  select: (p: number) => void;
}) {
  if (count <= 1) return null;
  return (
    <div className="paging">
      <button
        aria-label="上一页"
        disabled={current < 1}
        onClick={() => select(current - 1)}
      >
        <ChevronLeft />
      </button>
      <span>
        {current + 1} / {count}
      </span>
      <button
        aria-label="下一页"
        disabled={current >= count - 1}
        onClick={() => select(current + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}

type ArchiveLocation = { month: string; page: number };
export function ArchiveIndex({
  posts,
  location,
  onSelect,
}: {
  posts: Entry[];
  location: ArchiveLocation;
  onSelect: (value: ArchiveLocation) => void;
}) {
  const grouped = new Map<string, Entry[]>();
  for (const p of posts) {
    const key = p.date.slice(0, 7);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(p);
  }
  const months = [...grouped.keys()];
  const { month, page } = location;
  const chosen = months.includes(month) ? month : months[0];
  const list = grouped.get(chosen) || [];
  const current = Math.max(0, Math.min(page, Math.ceil(list.length / 6) - 1));
  return (
    <section
      id="archive"
      className="chapter archive"
      aria-labelledby="archive-title"
    >
      <div className="archive-grid">
        <div className="archive-art">
          <div data-anchor="" className="art-spot" />
          <h2 id="archive-title">
            归档
            <span className="dot" />
          </h2>
        </div>
        <div className="archive-content">
          {months.length ? (
            <>
              <div className="calendar-tabs" aria-label="按月份浏览">
                {months.map((m) => (
                  <button
                    key={m}
                    aria-pressed={m === chosen}
                    onClick={() => {
                      onSelect({ month: m, page: 0 });
                    }}
                  >
                    {m.replace("-", ".")}
                    <small>{grouped.get(m)?.length}</small>
                  </button>
                ))}
              </div>
              <div className="timeline">
                {list.slice(current * 6, current * 6 + 6).map((p) => (
                  <a key={p.id} href={articleUrl(p.id)}>
                    <time dateTime={p.date}>{p.date.slice(-2)}</time>
                    <strong>{p.title}</strong>
                  </a>
                ))}
              </div>
              <PageLinks
                current={current}
                count={Math.ceil(list.length / 6)}
                select={(page) => onSelect({ month: chosen, page })}
              />
            </>
          ) : (
            <Empty text="暂无归档" />
          )}
        </div>
      </div>
    </section>
  );
}
