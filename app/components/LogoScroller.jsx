"use client";

import { useState, useEffect } from "react";

// Native port of the Calibre "LogoScroller" Framer component.
// Seamless dual-track marquee. The band has a FIXED, responsive height and
// vertically centers + clips its content. Each logo reserves its exact box via
// `aspectRatio` so the track width never shifts as images load (no speed jumps).
// On phones the set is thinned to 12 logos so the animated layer stays
// small enough that mobile Safari won't drop it mid-scroll.
export default function LogoScroller({ logos = [] }) {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  if (!logos.length) return null;

  const sample = (arr, n) => {
    if (arr.length <= n) return arr;
    const step = arr.length / n;
    return Array.from({ length: n }, (_, i) => arr[Math.floor(i * step)]);
  };
  const shown = mobile ? sample(logos, 12) : logos;
  const dur = mobile ? 30 : 64;

  const renderLogo = (logo, i) => (
    <span key={i} className="ls__cell">
      <img
        src={logo.s}
        alt={logo.n || ""}
        draggable={false}
        decoding="async"
        className="ls__logo"
        style={{
          height: `calc(var(--lh) * ${typeof logo.scale === "number" ? logo.scale : 1})`,
          aspectRatio: typeof logo.ar === "number" ? String(logo.ar) : undefined,
          transform: typeof logo.dy === "number" ? `translateY(${logo.dy}px)` : undefined,
        }}
      />
    </span>
  );

  return (
    <div className="ls__band">
      <style>{`
        .ls__band {
          --lh: 24px;
          --row: calc(var(--lh) * 1.6);
          --gap: 36px;
          position: relative; width: 100%; height: var(--row);
          overflow: hidden; display: flex; align-items: center;
        }
        @media (max-width: 640px) {
          .ls__band { --lh: 19px; --gap: 26px; }
        }
        @keyframes ls__scroll { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
        .ls__inner { display: flex; width: max-content; animation: ls__scroll ${dur}s linear infinite; }
        .ls__track { display: flex; align-items: center; gap: var(--gap); padding-right: var(--gap); flex-shrink: 0; }
        .ls__cell { display: inline-flex; align-items: center; flex: 0 0 auto; }
        .ls__logo {
          width: auto; max-width: none; display: block; object-fit: contain;
          filter: brightness(0); opacity: 0.55; transition: opacity 240ms ease; user-select: none;
        }
        .ls__band:hover .ls__inner { animation-play-state: paused; }
        .ls__logo:hover { opacity: 1; }
        @media (prefers-reduced-motion: reduce) { .ls__inner { animation: none; } }
      `}</style>
      <div className="ls__inner">
        <div className="ls__track">{shown.map(renderLogo)}</div>
        <div className="ls__track" aria-hidden="true">{shown.map((l, i) => renderLogo(l, i + shown.length))}</div>
      </div>
    </div>
  );
}
