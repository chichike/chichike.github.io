"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { contentOpacity, followScroll, knotPose, type Anchor } from "./motion";

export const chapters = [
  ["home", "首页"],
  ["posts", "文章"],
  ["projects", "项目"],
  ["about", "关于"],
] as const;
const last = chapters.length - 1;
const indexOfChapter = (key: string) =>
  chapters.findIndex(([id]) => id === key);
function scrollToChapter(id: string, animate = true) {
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
export function useChapters(visible: boolean) {
  const [active, setActive] = useState("home");

  useEffect(() => {
    if (!visible) return;
    const blocks = chapters.map(([key]) => document.getElementById(key)!);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(pointer:coarse)");
    const narrow = matchMedia("(max-width: 700px)");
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
    let positions: Anchor[] = [];
    let anchorTops: number[] = [], overflow: number[] = [];
    let travel = { position: 0, velocity: 0 };
    let goal = 0, motionFrame = 0, lastFrame = 0, stageWidth = 1;
    let destination: number | undefined;
    let painted = -1,
      launch = false;
    function read() {
      if (!live) return;
      tops = offsets();
      overflow = blocks.map((b) => Math.max(0, b.offsetHeight - innerHeight));
      stageWidth = Math.max(1, stage.clientWidth);
      positions = anchors.map((el, i) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.x + r.width * 0.5,
          y: r.top + scrollY - tops[i] + r.height * 0.5,
          side: r.width,
        };
      });
      anchorTops = positions.map(p => p.y);
      draw();
    }
    function renderKnot() {
      const pose = knotPose(positions, travel.position, innerHeight, narrow.matches);
      stage.style.transform =
        `translate3d(${pose.x}px,${pose.y}px,0) translate(-50%,-50%) ` +
        `rotate(${pose.rotation}deg) scale(${pose.side / stageWidth})`;
      stage.style.opacity = String(pose.opacity);
      stage.style.setProperty("--backdrop", String(pose.backdrop));
      stage.style.setProperty("--tilt", String(pose.tilt));
      blocks.forEach((block, index) => {
        const opacity = contentOpacity(index, travel.position, goal);
        block.style.opacity = opacity === 1 ? "" : String(opacity);
      });
    }
    function advance(now: number) {
      motionFrame = 0;
      if (!live) return;
      const elapsed = Math.max(0, (now - lastFrame) / 1000);
      lastFrame = now;
      travel = followScroll(travel, goal, elapsed);
      renderKnot();
      if (travel.position !== goal || travel.velocity)
        motionFrame = requestAnimationFrame(advance);
    }
    function draw() {
      if (!live || !positions.length) return;
      const y = Math.max(0, scrollY);
      let i = 0;
      while (i < last && y >= tops[i + 1] - 1) i++;
      const delta = Math.max(0, y - tops[i]);
      const distance = i < last ? tops[i + 1] - tops[i] : innerHeight;
      const h = Math.min(distance, innerHeight);
      const extra = Math.max(0, distance - h);
      const blend = i === last ? 0 : Math.max(0, Math.min(1, (delta - extra) / h));
      const nearest = blend > 0.47 ? i + 1 : i;
      goal = reduce.matches ? nearest : i + blend;
      // Tall chapters scroll their artwork with the text. Only posts stay fixed.
      positions.forEach((p, index) => {
        p.y = anchorTops[index] - (index === 1 ? 0 : Math.min(Math.max(y - tops[index], 0), overflow[index]));
      });
      if (init || reduce.matches) {
        cancelAnimationFrame(motionFrame);
        motionFrame = 0;
        travel = { position: goal, velocity: 0 };
        renderKnot();
      } else if (!motionFrame) {
        if (travel.position === goal) renderKnot();
        else {
          lastFrame = performance.now();
          motionFrame = requestAnimationFrame(advance);
        }
      }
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
      settle();
    }
    function settle() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        destination = undefined;
        document.documentElement.classList.remove("chapter-jump");
        if (!live || init || painted < 0 || indexOfChapter(matchSection()) < 0)
          return;

        const id = chapters[painted][0];
        if (matchSection() !== id) {
          history.replaceState(history.state, "", "#/" + id);
        }
      }, 170);
    }
    const navigate = (n: number) => {
      if (n < 0 || n > last) return;
      lastJump = performance.now();
      destination = n;
      if (Math.abs(painted - n) > 1)
        document.documentElement.classList.add("chapter-jump");
      scrollToChapter(chapters[n][0]);
      settle();
    };
    // Scrolling updates the URL with replaceState, which never fires hashchange.
    // Go to the requested section on every activation, even for a repeated hash.
    function follow(e: MouseEvent) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      const hash = link?.getAttribute("href");
      if (!hash?.startsWith("#/") || link?.target || link?.hasAttribute("download")) return;
      const index = indexOfChapter(hash.slice(2));
      if (index < 0) return;
      e.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      navigate(index);
    }
    function followHistory() {
      if (matchSection() === "archive") {
        location.replace("./archive.html");
        return;
      }
      navigate(indexOfChapter(matchSection()));
    }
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
      const index = destination ?? Math.max(0, painted);
      const item = blocks[index].getBoundingClientRect();
      if (
        (same && now - lastJump < 175) ||
        (same && gap < 115 && now - lastJump < 1100)
      ) {
        e.preventDefault();
        return;
      }
      if (destination === undefined && item.height > innerHeight + 3) {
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
      const cur = destination ?? Math.max(0, painted);
      let index = -1;
      if (e.key === "Home") index = 0;
      else if (e.key === "End") index = last;
      else if (blocks[cur].offsetHeight <= innerHeight + 3) {
        if (e.key === "PageDown" || e.key === "ArrowDown") index = cur + 1;
        if (e.key === "PageUp" || e.key === "ArrowUp") index = cur - 1;
      }
      if (index >= 0 && index <= last) {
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
      .querySelectorAll(".hero-grid,.post-content,.project-grid,.profile-grid")
      .forEach((el) => resizeObserver.observe(el));
    const touch = () => {
      document.documentElement.classList.toggle(
        "snap-touch",
        small.matches && !reduce.matches,
      );
      draw();
    };
    touch();
    body.addEventListener("click", follow);
    window.addEventListener("hashchange", followHistory);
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
      cancelAnimationFrame(motionFrame);
      cancelAnimationFrame(measure);
      cancelAnimationFrame(initialFrame);
      clearTimeout(timer);
      resizeObserver.disconnect();
      document.documentElement.classList.remove("snap-touch", "chapter-jump");
      body.removeEventListener("click", follow);
      window.removeEventListener("hashchange", followHistory);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      reduce.removeEventListener("change", touch);
    };
  }, [visible]);
  return active;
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
