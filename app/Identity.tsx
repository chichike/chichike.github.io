import { useEffect, useRef, useState } from "react";
import { Mail } from "lucide-react";
import type { Profile } from "./book";

export function Mark() {
  return (
    <svg
      className="mark"
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="5.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M50.53 36.21L51.10 35.69L51.64 35.16L52.16 34.62L52.64 34.06L53.09 33.50L53.52 32.93L53.91 32.35L54.27 31.76L54.60 31.17L54.90 30.58L55.16 29.98L55.39 29.38L55.59 28.78L55.75 28.18L55.88 27.59L55.98 26.99L56.04 26.40L56.07 25.82L56.07 25.24L56.03 24.68L55.96 24.12L55.86 23.57L55.72 23.03L55.55 22.51L55.36 22.00L55.12 21.50L54.86 21.02L54.57 20.56L54.25 20.12L53.90 19.69L53.52 19.29L53.12 18.91L52.69 18.54L52.23 18.20L51.75 17.89L51.24 17.60L50.71 17.33L50.16 17.09L49.59 16.88L49.00 16.69L48.39 16.53L47.77 16.40L47.12 16.29L46.46 16.22L45.79 16.17L45.11 16.16L44.41 16.17L43.70 16.22L42.99 16.29L42.27 16.40L41.54 16.53L40.80 16.70L40.06 16.90L39.32 17.12L38.58 17.38L37.83 17.67L37.09 17.98L36.35 18.33L35.62 18.70L34.89 19.10L34.17 19.54L33.45 19.99L32.74 20.48L32.04 20.99L31.36 21.53L30.68 22.09L30.02 22.68L29.38 23.29L28.75 23.92L28.13 24.57L27.54 25.25L26.96 25.94L26.40 26.66L25.86 27.39L25.35 28.13L24.85 28.90L24.38 29.68L23.93 30.47L23.51 31.27L23.10 32.08M20.79 48.67L20.96 49.41L21.16 50.14L21.38 50.85L21.62 51.54L21.89 52.21L22.19 52.85L22.50 53.48L22.84 54.08L23.19 54.65L23.57 55.20L23.96 55.73L24.37 56.22L24.80 56.69L25.25 57.13L25.71 57.54L26.18 57.92L26.67 58.27L27.17 58.58L27.68 58.87L28.20 59.12L28.73 59.34L29.26 59.52L29.80 59.68L30.35 59.80L30.90 59.88L31.45 59.93L32.00 59.95L32.55 59.93L33.10 59.88L33.65 59.80L34.20 59.68L34.74 59.52L35.27 59.34L35.80 59.12L36.32 58.87L36.83 58.58L37.33 58.27L37.82 57.92L38.29 57.54L38.75 57.13L39.20 56.69L39.63 56.22L40.04 55.73L40.43 55.20L40.81 54.65L41.16 54.08L41.50 53.48L41.81 52.85L42.11 52.21L42.38 51.54L42.62 50.85L42.84 50.14L43.04 49.41L43.21 48.67L43.35 47.91L43.47 47.13L43.57 46.34L43.63 45.54L43.67 44.73L43.68 43.91L43.66 43.08L43.62 42.24L43.54 41.39L43.44 40.54L43.31 39.69L43.15 38.84L42.96 37.98L42.75 37.12L42.51 36.27L42.24 35.42L41.94 34.58L41.62 33.74L41.27 32.91L40.90 32.08L40.49 31.27L40.07 30.47L39.62 29.67L39.15 28.90L38.65 28.13L38.14 27.39M24.68 17.12L23.94 16.90L23.20 16.70L22.46 16.53L21.73 16.40L21.01 16.29L20.30 16.22L19.59 16.17L18.89 16.16L18.21 16.17L17.54 16.22L16.88 16.29L16.23 16.40L15.61 16.53L15.00 16.69L14.41 16.88L13.84 17.09L13.29 17.33L12.76 17.60L12.25 17.89L11.77 18.20L11.31 18.54L10.88 18.91L10.48 19.29L10.10 19.69L9.75 20.12L9.43 20.56L9.14 21.02L8.88 21.50L8.64 22.00L8.45 22.51L8.28 23.03L8.14 23.57L8.04 24.12L7.97 24.68L7.93 25.24L7.93 25.82L7.96 26.40L8.02 26.99L8.12 27.59L8.25 28.18L8.41 28.78L8.61 29.38L8.84 29.98L9.10 30.58L9.40 31.17L9.73 31.76L10.09 32.35L10.48 32.93L10.91 33.50L11.36 34.06L11.84 34.62L12.36 35.16L12.90 35.69L13.47 36.21L14.07 36.71L14.69 37.20L15.34 37.67L16.02 38.13L16.71 38.57L17.43 38.99L18.17 39.39L18.94 39.77L19.72 40.13L20.52 40.47L21.33 40.78L22.16 41.07L23.01 41.34L23.87 41.59L24.74 41.81L25.63 42.00L26.52 42.17L27.42 42.32L28.33 42.44L29.24 42.53L30.16 42.60L31.08 42.64L32.00 42.65L32.92 42.64L33.84 42.60L34.76 42.53" />
    </svg>
  );
}
function GitIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 .65a11.65 11.65 0 0 0-3.68 22.7c.59.1.8-.26.8-.57V20.6c-3.25.71-3.94-1.38-3.94-1.38-.53-1.36-1.3-1.71-1.3-1.71-1.05-.73.09-.71.09-.71 1.16.08 1.78 1.2 1.78 1.2 1.05 1.77 2.73 1.25 3.4.96.1-.75.4-1.26.74-1.55-2.59-.3-5.31-1.3-5.31-5.76 0-1.27.45-2.31 1.2-3.13-.13-.3-.52-1.49.11-3.09 0 0 .98-.31 3.2 1.19a11.08 11.08 0 0 1 5.82 0c2.23-1.5 3.2-1.19 3.2-1.19.64 1.60.24 2.79.12 3.09.74.82 1.19 1.86 1.19 3.13 0 4.47-2.72 5.46-5.32 5.76.42.35.8 1.07.8 2.16v3.21c0 .31.21.68.81.57A11.65 11.65 0 0 0 12 .65Z" />
    </svg>
  );
}
function BiliIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect x="1.7" y="5.9" width="20.6" height="15.6" rx="4" />
      <path d="m6.2 1.9 3.6 3.8m8-3.8-3.6 3.8m-6.3 6v3.1m8.2-3.1v3.1" />
    </svg>
  );
}

function QQ({ number }: { number: string }) {
  const [feedback, setFeedback] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(number);
      ok = true;
    } catch {
      const input = document.createElement("textarea");
      input.value = number;
      input.readOnly = true;
      input.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.append(input);
      input.select();
      try { ok = document.execCommand("copy"); } catch {}
      input.remove();
    }
    if (!ok) {
      window.prompt("复制 QQ 号", number);
      return;
    }
    setFeedback("已复制 " + number);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(""), 2100);
  }
  return (
    <button type="button" className="qq" data-lobe="3" onClick={copy}
      aria-label={"复制 QQ 号 " + number} title={"点击复制 QQ 号 " + number}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 1.7c-4.05 0-6.48 3.55-6.48 8.23 0 .37-.63 1.26-.48 2.26-1.6 2.04-2.72 5.55-1.8 6.2.45.34 1.4-.54 2.27-1.68.47 1.23 1.14 2.14 2.03 2.87-1.16.25-2.01.77-2.01 1.41 0 .92 1.68 1.39 3.68 1.39 1.25 0 2.22-.22 2.79-.59.57.37 1.54.59 2.79.59 2 0 3.68-.47 3.68-1.39 0-.64-.85-1.16-2.01-1.41.89-.73 1.56-1.64 2.03-2.87.87 1.14 1.82 2.02 2.27 1.68.92-.65-.2-4.16-1.8-6.2.15-1-.48-1.89-.48-2.26C18.48 5.25 16.05 1.7 12 1.7Z"/>
      </svg>
      <strong>QQ</strong>
      <span>{number}</span>
      <small className="copied" role="status">{feedback}</small>
    </button>
  );
}

export function Opening({ name }: { name: string }) {
  const [show, set] = useState(true);
  useEffect(() => {
    if (!show) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const dismiss = () => set(false);
    if (reduced.matches || document.documentElement.classList.contains("skip-opening")) {
      queueMicrotask(dismiss);
      return;
    }
    // The CSS animation may have finished before a slow script hydrated.
    const id = setTimeout(dismiss, 1900);
    reduced.addEventListener("change", dismiss);
    window.addEventListener("keydown", dismiss);
    window.addEventListener("wheel", dismiss);
    window.addEventListener("touchstart", dismiss);
    window.addEventListener("hashchange", dismiss);
    return () => {
      clearTimeout(id);
      reduced.removeEventListener("change", dismiss);
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("touchstart", dismiss);
      window.removeEventListener("hashchange", dismiss);
    };
  }, [show]);
  return show ? (
    <button
      className="opening"
      aria-label="跳过开场"
      onClick={() => set(false)}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) set(false);
      }}
    >
      <span className="opening-name">
        <Mark />
        {[...name].map((c, i) => (
          <span key={i} style={{ animationDelay: 140 + i * 65 + "ms" }}>
            {c}
          </span>
        ))}
      </span>
    </button>
  ) : null;
}

export function Landing({ info }: { info: Profile }) {
  const label = info.name.length;
  return (
    <section className="hero chapter" id="home" aria-label="首页">
      <div className="hero-grid">
        <div className="signature">
          <a
            className="portrait"
            href="#/about"
            aria-label="关于"
          >
            <img
              src="./avatar.jpg"
              width="1080"
              height="1080"
              alt={info.name + " 的头像"}
              fetchPriority="high"
            />
          </a>
          <h1 className={label > 8 ? "extended" : label > 5 ? "wide" : ""}>
            {info.name}
            <span className="dot" aria-hidden="true" />
          </h1>
          {info.bio && <p className="motto" lang="de">{info.bio}</p>}
        </div>
        <div className="figure" data-anchor="" aria-hidden="true" />
      </div>
      <a
        href="#/posts"
        className="scroll-cue"
        aria-label="向下浏览文章"
      >
        <svg
          viewBox="0 0 24 36"
          width="22"
          height="34"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          aria-hidden="true"
        >
          <rect x="2.25" y="1.75" width="19.5" height="32.5" rx="9.75" />
          <path
            className="mouse"
            d="M12 9v5"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </a>
    </section>
  );
}
export function Personal({ info }: { info: Profile }) {
  return (
    <section id="about" className="personal chapter" aria-label="关于">
      <div className="profile-grid">
        <div className="about-knot" data-anchor="" aria-hidden="true" />
        <div className="contact-card">
          <div className="avatar-line">
            <img
              src="./avatar.jpg"
              width="1080"
              height="1080"
              alt={info.name + " 的头像"}
            />
            <h2>
              {info.name}
              <span className="dot" aria-hidden="true" />
            </h2>
          </div>
          {info.about && <p className="intro-text">{info.about}</p>}
          <div className="contacts" aria-label="联系方式">
            {info.github && (
              <a
                data-lobe="0"
                href={info.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitIcon />
                <strong>GitHub</strong>
                <span>
                  {info.github
                    .replace("https://github.com/", "@")
                    .replace(/\/$/, "")}
                </span>
              </a>
            )}
            {info.bilibili && (
              <a
                data-lobe="1"
                href={info.bilibili}
                target="_blank"
                rel="noopener noreferrer"
              >
                <BiliIcon />
                <strong>Bilibili</strong>
                <span>
                  {
                    info.bilibili
                      .replace("https://space.bilibili.com/", "")
                      .split(/[?#]/)[0]
                  }
                </span>
              </a>
            )}
            {info.qq && <QQ number={info.qq} />}
            {info.email && (
              <a data-lobe="2" href={"mailto:" + info.email}>
                <Mail />
                <strong>Email</strong>
                <span>{info.email}</span>
              </a>
            )}
          </div>
        </div>
      </div>
      <footer className="end-line">
        <a href="#/home">
          <Mark />
          {info.name}
        </a>
        <div>
          <a href="#/home">回到首页</a>
        </div>
      </footer>
    </section>
  );
}
