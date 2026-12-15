"use client";

import { Playback, ArrowUpRight } from "@/components/ui/Icons";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { tours } from "@/data/tours";
import type { Project } from "@/data/types";

import { palette } from "./looks";
function isSaver() {
  try {
    return localStorage.getItem("mk-preview-mode") === "manual";
  } catch {
    return false;
  }
}
export function PreviewMode() {
  const [manual, set] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => set(isSaver()));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <button
      type="button"
      className="preview-mode"
      aria-pressed={manual}
      onClick={() => {
        set(!manual);
        try {
          localStorage.setItem("mk-preview-mode", manual ? "auto" : "manual");
        } catch {}
        window.dispatchEvent(new Event("preview-preference"));
      }}
    >
      {manual ? "Data saver on · Tap to play" : "Data saver off"}
    </button>
  );
}

// Only one preview video plays at a time, and only once scrolling settles.
// Decoding video while the page scrolls was a large share of scroll lag.
let owner: symbol | null = null;
const claimants = new Set<() => void>();
let scrollStill = true;
let stillTimer = 0;
let scrollWatchers = 0;
function onPageScroll() {
  if (scrollStill) {
    scrollStill = false;
    claimants.forEach((fn) => fn());
  }
  clearTimeout(stillTimer);
  stillTimer = window.setTimeout(() => {
    scrollStill = true;
    claimants.forEach((fn) => fn());
  }, 250);
}

/** `exclusive`: an autoplaying preview that takes turns with the others.
 *  Hover-driven previews leave it off: the pointer already picks one. */
export function usePlayback(ref: RefObject<HTMLElement | null>, exclusive = false) {
  const [state, update] = useState({ visible: false, auto: false });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & {
      connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
    };
    const connection = device.connection;
    const me = Symbol();
    let inView = false;
    let shown = false;
    function sync() {
      const limited = isSaver() || connection?.saveData || connection?.effectiveType?.includes("2g");
      const want = inView && !document.hidden;
      if (!exclusive) {
        const auto = !motion.matches && !limited;
        update((old) => (old.visible === want && old.auto === auto ? old : { visible: want, auto }));
        return;
      }
      if (!want && owner === me) {
        owner = null;
        // Hand the turn to another preview that is still on screen.
        queueMicrotask(() => claimants.forEach((fn) => fn !== sync && fn()));
      }
      if (want && scrollStill && owner === null) owner = me;
      // Keep a playing video running through a scroll; only new ones wait.
      const next = want && owner === me && (scrollStill || shown);
      shown = next;
      update((old) => {
        const auto = !motion.matches && !limited;
        return old.visible === next && old.auto === auto ? old : { visible: next, auto };
      });
    }
    if (exclusive) {
      claimants.add(sync);
      if (!scrollWatchers++) window.addEventListener("scroll", onPageScroll, { passive: true });
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        inView = e.intersectionRatio >= 0.32;
        sync();
      },
      { threshold: [0, 0.32] },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("preview-preference", sync);
    motion.addEventListener("change", sync);
    connection?.addEventListener("change", sync);
    return () => {
      if (exclusive) {
        claimants.delete(sync);
        if (owner === me) {
          owner = null;
          queueMicrotask(() => claimants.forEach((fn) => fn()));
        }
        if (!--scrollWatchers) window.removeEventListener("scroll", onPageScroll);
      }
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("preview-preference", sync);
      motion.removeEventListener("change", sync);
      connection?.removeEventListener("change", sync);
    };
  }, [ref, exclusive]);
  return state;
}

export function Device({ project, playing }: { project: Project; playing: boolean }) {
  const { id, name } = tours[project.slug];
  const img = project.image;
  return (
    <div className="mock-scene" style={palette(id)}>
      <div className="mock-wide">
        <div aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{name}</span>
        </div>
        {img && <Image unoptimized src={img.src} width={img.width} height={img.height} alt={img.alt} />}
      </div>
      <div className="mock-phone">
        <Image
          unoptimized
          width={360}
          height={570}
          src={"/loops/" + id + ".webp"}
          alt={name + " mobile interface"}
        />
        {playing && (
          <video
            key={id}
            aria-hidden="true"
            autoPlay
            playsInline
            muted
            loop
            disablePictureInPicture
            src={"/loops/" + id + ".mp4"}
            onPlaying={(e) => (e.currentTarget.style.opacity = "1")}
          />
        )}
      </div>
    </div>
  );
}

export function CasePreview({ project }: { project: Project }) {
  const node = useRef<HTMLDivElement>(null);
  const { visible, auto } = usePlayback(node, true);
  const [manual, set] = useState<boolean>();
  const running = manual ?? auto;
  useEffect(() => {
    try {
      localStorage.setItem("mk-last", project.slug);
    } catch {}
    const quiet = (e: Event) => {
      if ((e.target as HTMLElement)?.closest?.("#walkthrough")) set(false);
    };
    document.addEventListener("play", quiet, true);
    return () => document.removeEventListener("play", quiet, true);
  }, [project.slug]);
  return (
    <div className="case-device" ref={node}>
      <Device project={project} playing={visible && running} />
      <div className="mock-links">
        <button type="button" onClick={() => set(!running)}>
          <Playback pause={running} />
          {running ? "Pause" : "Play"} preview
        </button>
        {project.image && (
          <a href={project.image.src} target="_blank" rel="noopener noreferrer">
            Screenshot <ArrowUpRight />
          </a>
        )}
      </div>
    </div>
  );
}

export function Continue({ projects }: { projects: Project[] }) {
  const [slug, set] = useState("");
  useEffect(() => {
    const read = () => {
      try {
        set(localStorage.getItem("mk-last") ?? "");
      } catch {}
    };
    const frame = requestAnimationFrame(read);
    window.addEventListener("pageshow", read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", read);
    };
  }, []);
  const last = projects.find((p) => p.slug === slug);
  if (!last) return null;
  return (
    <Link className="resume-project" prefetch={false} href={"/projects/" + slug}>
      Continue exploring · {last.title} →
    </Link>
  );
}
