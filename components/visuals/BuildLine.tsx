"use client";
import { useEffect, useState } from "react";

const phrases = [
  "chatbots",
  "websites",
  "AI agents",
  "RAG systems",
  "APIs",
  "ML models",
];

/** Keep a stable accessible sentence while the visible editor types and backspaces. */
export function BuildLine() {
  const [word, setWord] = useState(phrases[0] + ".");
  useEffect(() => {
    const study = document.querySelector(".sculpture")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let index = 0,
      value = phrases[0] + ".",
      deleting = true,
      first = true;
    let timer: number;
    function tick() {
      const full = phrases[index] + ".";
      value = deleting ? value.slice(0, -1) : full.slice(0, value.length + 1);
      setWord(value);
      let wait = deleting ? 35 : 74;
      if (!value) {
        index = (index + 1) % phrases.length;
        deleting = false;
        wait = 130;
      } else if (value === full) {
        deleting = true;
        wait = 2130;
      }
      timer = window.setTimeout(tick, wait);
    }
    let visible = true;
    function sync() {
      clearTimeout(timer);
      if (
        study.getAttribute("data-playing") !== "true" ||
        motion.matches ||
        !visible || document.hidden
      ) {
        value = phrases[index] + ".";
        deleting = true;
        setWord(value);
        return;
      }
      timer = window.setTimeout(tick, first ? 4250 : 2100);
      first = false;
    }
    const replay = study.querySelector(".replay-build");
    const restart = () => {
      first = deleting = true;
      index = 0;
      value = phrases[index] + ".";
      setWord(value);
      sync();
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
      clearTimeout(timer);
      observer.disconnect();
      inView.disconnect();
      replay?.removeEventListener("click", restart);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className="specialties">
      <span className="sr-only">
        I build chatbots, websites, AI agents, RAG systems, APIs and ML models.
      </span>
      <span aria-hidden="true">&lt;</span>
      <div aria-hidden="true">
        <span>I build {word}</span>
      </div>
      <span aria-hidden="true">/&gt;</span>
    </div>
  );
}
