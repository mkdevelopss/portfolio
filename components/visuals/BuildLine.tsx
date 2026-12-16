"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const phrases = [
  "chatbots",
  "websites",
  "AI agents",
  "RAG systems",
  "APIs",
  "ML models",
];

/**
 * Keep a stable accessible sentence while the visible editor types and backspaces.
 *
 * The letters are revealed by CSS (a clipping window that steps one character at
 * a time), so React only updates once per word instead of once per letter. That
 * keeps the browser from re-laying out the hero many times a second.
 */
export function BuildLine() {
  const [index, setIndex] = useState(0);
  // "still": whole word, no motion. "in": type the word.
  // "out": wait (--hold), then erase it. One transform animation at a time, so
  // the browser can run it off the main thread.
  const [mode, setMode] = useState<"still" | "in" | "out">("still");
  const [hold, setHold] = useState(4250);
  const win = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const study = document.querySelector(".hero-stage")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let first = true;
    function sync() {
      if (
        study.getAttribute("data-playing") !== "true" ||
        motion.matches ||
        !visible || document.hidden
      ) {
        setMode("still");
        return;
      }
      setHold(first ? 4250 : 2100);
      setMode("out");
      first = false;
    }
    const replay = study.querySelector(".replay-build");
    const restart = () => {
      first = true;
      setIndex(0);
      setMode("still");
      // Let the still word paint before starting again.
      requestAnimationFrame(sync);
    };
    replay?.addEventListener("click", restart);
    const observer = new MutationObserver(sync);
    observer.observe(study, {
      attributes: true,
      attributeFilter: ["data-playing"],
    });
    const inView = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      sync();
    });
    inView.observe(document.querySelector(".specialties")!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      inView.disconnect();
      replay?.removeEventListener("click", restart);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  const word = phrases[index] + ".";
  const style = { "--n": word.length, "--hold": `${hold}ms` } as CSSProperties;
  return (
    <div className="specialties">
      <span className="sr-only">
        I build chatbots, websites, AI agents, RAG systems, APIs and ML models.
      </span>
      <span aria-hidden="true">&lt;</span>
      <div aria-hidden="true">
        <span>I build </span>
        <span
          ref={win}
          // A new key restarts the CSS animations for each word.
          key={`${index}-${mode}-${hold}`}
          className="bl-win"
          data-run={mode === "still" ? undefined : mode}
          style={style}
          onAnimationEnd={(e) => {
            if (e.target !== win.current) return;
            if (e.animationName === "bl-in") {
              setHold(2130);
              setMode("out");
            } else if (e.animationName === "bl-out") {
              setIndex((i) => (i + 1) % phrases.length);
              setMode("in");
            }
          }}
        >
          <span>{word}</span>
        </span>
      </div>
      <span aria-hidden="true">/&gt;</span>
    </div>
  );
}
