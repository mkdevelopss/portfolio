"use client";

import { useEffect, useRef, useState } from "react";

import { draw } from "./draw";

const studies = ["Neural bloom", "Phase shift", "Orbit knot"];

export function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState(0);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const controls = useRef<{update: (mode:number,playing:boolean)=>void} | null>(null);
  const elapsed = useRef(0);
  const tilt = useRef(0);
  const yaw = useRef(0);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(pointer: coarse), (max-width: 800px)").matches;
    let scrollingUntil = 0;
    const onScroll = () => { scrollingUntil = performance.now() + 145; };
    if (compact) window.addEventListener("scroll", onScroll, { passive: true });
    // Phones start on a still frame; the play button starts the animation.
    const reset = () => setPlaying(!motion.matches && !compact);
    motion.addEventListener("change", reset);
    reset();
    let mode = 0, playing = false;
    let frame = 0, last = 0, side = 0;
    let worker: Worker | undefined;
    let busy = false, redraw = false;
    const paint = () => {
      if (!side) return;
      if (busy) { redraw = true; return; }
      redraw = false;
      if (worker) {
        busy = true;
        worker.postMessage({ side, compact, mode, time: elapsed.current, tilt: tilt.current, yaw: yaw.current });
      } else {
        ctx.setTransform(side/800,0,0,side/800,side/2,side/2);
        ctx.globalCompositeOperation = "lighter";
        draw(ctx, mode, elapsed.current, tilt.current, yaw.current);
      }
    };
    const fallback = () => {
      worker?.terminate();
      worker = undefined;
      busy = false;
      paint();
    };
    // Limit the worker to a single frame in flight even on slow devices.
    if (typeof OffscreenCanvas !== "undefined" && typeof Worker !== "undefined") {
      try {
        worker = new Worker(new URL("./sculpture.worker.ts", import.meta.url));
        worker.onerror = fallback;
        worker.onmessage = ({ data: {image:data,renderer} }: MessageEvent<{image:ImageBitmap;renderer:string}>) => {
          if (el.dataset.renderer !== renderer) el.dataset.renderer = renderer;
          busy = false;
          ctx.resetTransform();
          ctx.globalCompositeOperation = "copy";
          ctx.drawImage(data,0,0,side,side);
          data.close();
          if (redraw) paint();
        };
      } catch { fallback(); }
    }
    const resize = new ResizeObserver(() => {
      // A smaller bitmap: fewer pixels to draw and copy on every frame.
      const next = compact ? Math.min(400, Math.round(el.clientWidth * 1.2)) : Math.min(800, Math.round(el.clientWidth * Math.min(1.5, Math.max(1, devicePixelRatio))));
      if (side === next) return;
      side = next;
      if (el.width !== side || el.height !== side) el.width = el.height = side;
      paint();
    });
    resize.observe(el);
    // About 20 frames a second (12 on phones). Between frames the loop sleeps
    // on a timer instead of waking the browser on every display refresh.
    const interval = compact ? (worker ? 80 : 100) : worker ? 50 : 66;
    let timer = 0;
    // Rest after a while with nobody interacting; hovering, dragging or
    // scrolling it back into view wakes it up again.
    const NAP_AFTER = 12000;
    let awakeSince = performance.now();
    const napping = (now: number) => now - awakeSince > NAP_AFTER;
    function tick(now: number) {
      frame = 0;
      if (napping(now)) return;
      const wait = Math.max(busy || now < scrollingUntil ? 40 : 0, interval - (now - last));
      if (wait > 4) {
        timer = window.setTimeout(() => { timer = 0; frame = requestAnimationFrame(tick); }, wait);
        return;
      }
      elapsed.current += Math.min(100, now-last)/1000;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    }
    let visible = false;
    const stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      frame = timer = 0;
    };
    const sync = () => {
      stop();
      if (playing && visible && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const wake = () => {
      const was = napping(performance.now());
      awakeSince = performance.now();
      if (was) sync();
    };
    controls.current = {update(nextMode, nextPlaying) {
      const changed = mode !== nextMode;
      mode = nextMode;
      playing = nextPlaying;
      awakeSince = performance.now();
      if (changed) paint();
      sync();
    }};
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) awakeSince = performance.now();
      visible = entry.isIntersecting;
      sync();
    });
    const host = el.parentElement!;
    host.addEventListener("pointerenter", wake);
    document.addEventListener("visibilitychange",sync);
    observer.observe(el);
    let drag: PointerEvent | null = null;
    const start = (e:PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      drag = e;
      wake();
    };
    const move = (e:PointerEvent) => {
      if (!drag || drag.pointerId!==e.pointerId) return;
      const speed = 6 / el.clientWidth;
      yaw.current += (e.clientX-drag.clientX)*speed;
      tilt.current -= (e.clientY-drag.clientY)*speed;
      drag=e;
      paint();
    };
    const release = () => {drag=null;};
    const key = (e:KeyboardEvent) => {
      if (!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown","Home"].includes(e.key)) return;
      e.preventDefault();
      wake();
      if (e.key==="Home") tilt.current=yaw.current=0;
      if (e.key==="ArrowRight") yaw.current+=.28;
      if (e.key==="ArrowLeft") yaw.current-=.28;
      if (e.key==="ArrowDown") tilt.current-=.28;
      if (e.key==="ArrowUp") tilt.current+=.28;
      paint();
    };
    el.addEventListener("pointerdown",start);
    el.addEventListener("pointermove",move);
    el.addEventListener("lostpointercapture",release);
    el.addEventListener("keydown",key);
    return () => {
      controls.current = null;
      window.removeEventListener("scroll", onScroll);
      worker?.terminate();
      document.removeEventListener("visibilitychange",sync);
      el.removeEventListener("pointerdown",start);
      el.removeEventListener("pointermove",move);
      el.removeEventListener("lostpointercapture",release);
      el.removeEventListener("keydown",key);
      stop();
      host.removeEventListener("pointerenter", wake);
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", reset);

    };
  }, []);

  useEffect(() => {
    controls.current?.update(mode, playing === true);
  }, [mode, playing]);

  return <div className="sculpture" data-playing={playing===true}>
    <canvas ref={canvas} tabIndex={0} role="img"
      aria-label={studies[mode]+". Drag or use arrow keys to rotate. Home resets the angle."}/>
    <span className="rotate-note" aria-hidden="true">↔ &nbsp; Drag to rotate</span>
    <div className="study-controls" role="group" aria-label="Particle animation and rotating specialties">
      <button aria-label="Previous sculpture" onClick={()=>setMode((mode+studies.length-1)%studies.length)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12 5-5 5 5 5"/></svg>
      </button>
      <span aria-live="polite"><b>0{mode+1}</b> / {studies[mode]}</span>
      <button aria-label="Next sculpture" onClick={()=>setMode((mode+1)%studies.length)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>
      </button>
      <button type="button" className="replay-build" aria-label="Replay opening animation" title="Replay opening animation">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 8a6.6 6.6 0 1 1 .6 5.1M3.5 3.5V8H8" /></svg>
      </button>
      <button aria-label={playing ? "Pause animation" : "Play animation"} onClick={()=>setPlaying(!playing)}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{playing ? <path d="M7 5v10m6-10v10"/> : <path d="M6 4v12l10-6Z" />}</svg>
      </button>
    </div>
  </div>;
}
