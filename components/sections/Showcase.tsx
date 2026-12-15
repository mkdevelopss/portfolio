"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { film, tours } from "@/data/tours";
import type { Project } from "@/data/types";
import { palette, field } from "@/components/projects/looks";
import { Device, Continue, usePlayback } from "@/components/projects/Reel";
import { Playback, ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { isHttpUrl } from "@/lib/utils";

const number = (n: number) => String(n).padStart(2, "0");
export function Showcase({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const swipe = useRef<[number, number] | null>(null);
  const { visible, auto } = usePlayback(root, true);
  const [manual, setManual] = useState<boolean>();
  const [browsing, setBrowsing] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocus] = useState(false);
  const [index, select] = useState(0);
  const project = projects[index] ?? projects[0];
  const count = projects.length;
  const tour = tours[project.slug];
  const enabled = manual ?? auto;
  const running = enabled && !browsing && visible && !hover && !focused && count > 1;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (!document.querySelector("dialog[open]")) select((i) => (i + 1) % count);
      else setBrowsing(true);
    }, 9000);
    return () => clearTimeout(timer);
  }, [index, running, count]);
  function jump(i: number) {
    select((i + count) % count);
    setBrowsing(true);
  }
  return (
    <section
      ref={root}
      id="projects"
      aria-label="Featured projects"
      aria-roledescription="carousel"
      className="cinematic"
      style={palette(tour.id)}
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLElement &&
          e.target.closest(".cut-controls") &&
          (e.key === "ArrowRight" || e.key === "ArrowLeft")
        ) {
          e.preventDefault();
          jump(index + (e.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <div id="live" className="container">
        <div className="cut-top">
          <h2>Featured projects</h2>
          <Link href="/projects" prefetch={false}>
            All projects <ArrowUpRight />
          </Link>
        </div>
        <div
          className="cut-stage"
          onMouseEnter={() => {
            if (matchMedia("(hover:hover)").matches) setHover(true);
          }}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setFocus(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
          }}
          onTouchCancel={() => {
            swipe.current = null;
          }}
          onTouchStart={(e) => {
            const t = e.touches[0];
            swipe.current = [t.clientX, t.clientY];
          }}
          onTouchEnd={(e) => {
            const t = e.changedTouches[0],
              start = swipe.current;
            swipe.current = null;
            if (!start) return;
            const dx = t.clientX - start[0];
            if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - start[1]))
              jump(index + (dx < 0 ? 1 : -1));
          }}
        >
          <div
            key={tour.id}
            className="cut-shot"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
          >
            <div className="cut-details" aria-live={running ? "off" : "polite"}>
              <small>{field(tour.id)}</small>
              <h3>{tour.name}</h3>
              <p>{tour.prompt}</p>
              <div className="cut-tech">
                {project.technologies.slice(0, 3).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <Device project={project} playing={visible && enabled} />
            <div className="cut-actions">
              <Link prefetch={false} href={"/projects/" + project.slug}>
                Explore project <ArrowRight />
              </Link>
              {isHttpUrl(project.demoUrl) && (
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                  Live site <ArrowUpRight />
                </a>
              )}
              <Link
                prefetch={false}
                href={film(tour.id).href}
                aria-label={"Watch " + tour.name + " film"}
              >
                <Playback /> <span>Film · {film(tour.id).duration}</span>
              </Link>
            </div>
          </div>
        </div>
        <div className="cut-controls">
          <button
            aria-label={
              enabled && !browsing ? "Pause slideshow and preview" : "Play slideshow and preview"
            }
            onClick={() => {
              setManual(browsing || !enabled);
              setBrowsing(false);
            }}
          >
            <Playback pause={enabled && !browsing} />
          </button>
          <b>
            {number(index + 1)} <span>/ {number(count)}</span>
          </b>
          <div className="cut-track">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                aria-label={"Show " + tours[p.slug].name}
                aria-current={index === i}
                onClick={() => jump(i)}
              >
                <i>
                  {index === i && <em key={String(running)} className={running ? "advancing" : ""} />}
                </i>
              </button>
            ))}
          </div>
          <button aria-label="Previous project" onClick={() => jump(index - 1)}>
            ←
          </button>
          <button aria-label="Next project" onClick={() => jump(index + 1)}>
            →
          </button>
        </div>
        <Continue projects={projects} />
      </div>
    </section>
  );
}
