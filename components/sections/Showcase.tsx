"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Project } from "@/data/types";

export function Showcase({ projects }: { projects: Project[] }) {
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const root = useRef<HTMLElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const project = projects[index] ?? projects[0];
  const total = projects.length;
  const running = auto && visible && !hovered && total > 1;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setAuto(!motion.matches);
    preference();
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .25;
      sync();
    }, { threshold: .25 });
    if (root.current) observer.observe(root.current);
    motion.addEventListener("change", preference);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setIndex(i => (i+1)%total), 6000);
    return () => clearInterval(timer);
  }, [running, total]);

  function select(i: number) {
    setAuto(false);
    setIndex((i+total)%total);
  }
  if (!project?.image || !project.demoUrl) return null;
  return (
    <section id="live" ref={root} aria-label="Live sites" aria-roledescription="carousel"
      className="container live-gallery"
      onFocus={e=>{if(e.target.matches(":focus-visible") && !e.target.closest(".cycle")) setAuto(false);}}>
      <div className="reel-heading">
        <p className="eyebrow">In production</p>
        <h2>Live sites<span>.</span></h2>
      </div>
      <div className="reel-nav" role="group" aria-label="Choose a live site">
        {projects.map((item,i) => (
          <button key={item.slug} type="button" aria-label={`Show ${item.title}`} aria-pressed={i===index} onClick={() => select(i)}>
            {item.image && <Image {...item.image} unoptimized alt=""/>}
            <span>{item.title}</span><b aria-hidden="true">0{i+1}</b>
          </button>
        ))}
      </div>
      <div className="reel-stage" onPointerEnter={e=>setHovered(e.pointerType==="mouse")} onPointerLeave={()=>setHovered(false)}>
        <div className="reel-frame"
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
            touch.current = null;
            if (Math.abs(x) > Math.max(44, Math.abs(y)*1.5)) select(index+(x<0?1:-1));
          }}>
          <div className="vp-windowbar">
            <span className="vp-traffic" aria-hidden="true"><i/><i/><i/></span>
            <span className="vp-window-title">{new URL(project.demoUrl).hostname}</span>
            <span className="vp-window-live"><span/> Live</span>
          </div>
          <a className="reel-screen" href={project.demoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.title} in a new tab`}>
            {projects.map((item,i)=>item.image && <Image key={item.slug} {...item.image} unoptimized
              alt={item.image.alt} aria-hidden={i!==index} data-current={i===index} />)}
          </a>
        </div>
        <div className="reel-caption" aria-live={auto?"off":"polite"}>
          <div><Link href={`/projects/${project.slug}`}>{project.title}</Link>
            <p>{project.technologies.slice(0,3).join(" · ")}</p></div>
          <a className="talk" href={project.demoUrl} target="_blank" rel="noopener noreferrer">Visit site <ArrowUpRight/></a>
        </div>
      </div>
      {total>1 && <div className="reel-controls">
        <button onClick={()=>select(index-1)} aria-label="Previous live project">←</button>
        <span>0{index+1} / 0{total}</span>
        <button onClick={()=>select(index+1)} aria-label="Next live project">→</button>
        <button className="cycle" onClick={()=>setAuto(!auto)} aria-label={auto?"Pause slideshow":"Play slideshow"}><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">{auto ? <path d="M7 5v10m6-10v10"/> : <path d="M6 4v12l10-6Z"/>}</svg></button>
      </div>}
    </section>
  );
}
