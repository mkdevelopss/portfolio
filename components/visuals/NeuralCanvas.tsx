"use client";

import { useEffect, useRef } from "react";

/**
 * Hero background: a small neural network that drifts and lights up around the
 * pointer. Pauses when off screen or in a background tab, and draws a single
 * still frame for people who prefer reduced motion.
 */
export function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = getComputedStyle(document.documentElement);
    let nodeColor = root.getPropertyValue("--net-node").trim() || "rgba(237,242,247,0.5)";
    let lineRgb = root.getPropertyValue("--net-line").trim() || "237,242,247";
    let accent = root.getPropertyValue("--accent").trim() || "#ff7a3d";

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999 };

    type Node = { x: number; y: number; vx: number; vy: number; r: number };
    let nodes: Node[] = [];

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, Math.max(28, (width * height) / 16000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: 1.2 + Math.random() * 1.6,
      }));
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      const maxDist = Math.min(150, Math.max(100, width / 9));
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const near = Math.hypot((a.x + b.x) / 2 - pointer.x, (a.y + b.y) / 2 - pointer.y) < 160;
            ctx!.strokeStyle = near ? accent : `rgba(${lineRgb},${(1 - d / maxDist) * 0.16})`;
            ctx!.globalAlpha = near ? (1 - d / maxDist) * 0.7 : 1;
            ctx!.lineWidth = near ? 1.2 : 1;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
            ctx!.globalAlpha = 1;
          }
        }
      }
      for (const n of nodes) {
        const near = Math.hypot(n.x - pointer.x, n.y - pointer.y) < 140;
        ctx!.fillStyle = near ? accent : nodeColor;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, near ? n.r + 1.2 : n.r, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function step() {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }
      draw();
      frame = requestAnimationFrame(step);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (reduce) draw();
      else if (visible && !document.hidden) frame = requestAnimationFrame(step);
    }

    function onPointer(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      if (reduce) draw();
    }
    function onLeave() {
      pointer.x = -9999;
      pointer.y = -9999;
    }
    function onTheme() {
      const s = getComputedStyle(document.documentElement);
      nodeColor = s.getPropertyValue("--net-node").trim() || nodeColor;
      lineRgb = s.getPropertyValue("--net-line").trim() || lineRgb;
      accent = s.getPropertyValue("--accent").trim() || accent;
      draw();
    }

    resize();
    start();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", onTheme);
    const host = canvas.parentElement?.parentElement ?? window;
    host.addEventListener("pointermove", onPointer as EventListener);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", start);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", onTheme);
      host.removeEventListener("pointermove", onPointer as EventListener);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
