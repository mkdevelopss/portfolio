"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Project } from "@/data/types";

export function Showcase({ projects }: { projects: Project[] }) {
  const [index, setIndex] = useState(0);
  const touch = useRef<[number, number] | null>(null);
  const project = projects[index] ?? projects[0];
  if (!project?.image || !project.demoUrl) return null;
  const move = (step: number) => setIndex((index + step + projects.length) % projects.length);
  return (
    <section className="studio rise" aria-label="Live projects" aria-roledescription="carousel">
      <div className="studio-frame"
        onPointerMove={e=>{
          if(e.pointerType!=="mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const el=e.currentTarget, bounds=el.getBoundingClientRect();
          el.style.setProperty("--rx", (7*(.5-(e.clientY-bounds.top)/bounds.height))+"deg");
          el.style.setProperty("--ry", (10*((e.clientX-bounds.left)/bounds.width-.5))+"deg");
        }}
        onPointerLeave={e=>{e.currentTarget.style.removeProperty("--rx");e.currentTarget.style.removeProperty("--ry")}}
        onTouchStart={({ touches }) => { touch.current = [touches[0].clientX, touches[0].clientY]; }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const x = changedTouches[0].clientX - touch.current[0];
          const y = changedTouches[0].clientY - touch.current[1];
          if (Math.abs(x) > Math.max(48, Math.abs(y) * 1.5)) move(x < 0 ? 1 : -1);
          touch.current = null;
        }}>
        <div className="vp-windowbar">
          <span className="vp-traffic" aria-hidden="true"><i/><i/><i/></span>
          <span className="vp-window-title">{new URL(project.demoUrl).hostname}</span>
          <span className="vp-window-live"><span/> Live</span>
        </div>
        <a className="studio-screen" href={project.demoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.title} in a new tab`}>
          <Image key={project.slug} {...project.image} alt={project.image.alt} sizes="(max-width: 960px) 95vw, 720px" loading="eager" fetchPriority="high" />
        </a>
        <div className="vp-showcase-footer" aria-live="polite" aria-atomic="true">
          <div className="vp-showcase-info">
            <strong>{project.title}</strong>
            <span>{project.technologies.slice(0,3).join(" · ")}</span>
          </div>
          <a className="vp-demo-link" href={project.demoUrl} target="_blank" rel="noopener noreferrer">Visit site <ArrowUpRight/></a>
        </div>
      </div>
      {projects.length > 1 && <div className="studio-strip">
        <button type="button" onClick={() => move(-1)} aria-label="Previous live project">←</button>
        {projects.map((item,i) => (
          <button key={item.slug} type="button" aria-label={`Show ${item.title}`} aria-pressed={i===index} onClick={() => setIndex(i)}>
            {item.image && <Image {...item.image} alt="" sizes="80px"/>}
          </button>
        ))}
        <button type="button" onClick={() => move(1)} aria-label="Next live project">→</button>
      </div>}
    </section>
  );
}
