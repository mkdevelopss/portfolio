import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Code, Download, Mail, Pin, Profile } from "@/components/ui/Icons";
import { ProjectCover } from "@/components/visuals/ProjectCover";
import type { Project } from "@/data/types";
import { profile } from "@/data/profile";
import { isEmail, isHttpUrl } from "@/lib/utils";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero({
  resumeHref,
  projectCount,
  featuredProject,
}: {
  resumeHref?: string;
  projectCount: number;
  featuredProject?: Project;
}) {
  const { email, github, linkedin } = profile.links;
  const demoUrl = featuredProject && isHttpUrl(featuredProject.demoUrl) ? featuredProject.demoUrl : undefined;
  const codeUrl = featuredProject && isHttpUrl(featuredProject.repoUrl) ? featuredProject.repoUrl : undefined;

  return (
    <section id="top" className="hero vp-hero" aria-label="Introduction">
      <div className="vp-orb vp-orb-one" aria-hidden="true" />
      <div className="vp-orb vp-orb-two" aria-hidden="true" />
      <div className="container">
        <div className="hero-grid vp-hero-grid">
          <div className="hero-copy">
            {profile.availability.open ? (
              <p className="availability rise" style={stagger(0)}>
                <span className="dot" aria-hidden="true" />
                {profile.availability.text}
              </p>
            ) : null}
            <p className="vp-eyeline rise" style={stagger(1)}>SOFTWARE ENGINEERING · AI &amp; FULL STACK</p>
            <h1 className="rise" style={stagger(1)}>
              <span className="hero-greeting">Hi, I&apos;m</span>
              <span className="accent">{profile.name}</span>
            </h1>
            <p className="vp-headline rise" style={stagger(2)}>From models to useful products.</p>
            <p className="hero-title rise" style={stagger(3)}>{profile.title}</p>
            <p className="hero-intro rise" style={stagger(3)}>{profile.intro}</p>
            <div className="vp-focus-pills rise" style={stagger(4)} aria-label="Focus areas">
              <span>AI / ML</span><span>Full stack</span><span>Research</span>
            </div>
            <div className="hero-ctas rise" style={stagger(4)}>
              <a className="btn btn-primary" href="#projects">
                Explore all {projectCount} projects <ArrowRight />
              </a>
              {resumeHref ? (
                <a className="btn btn-secondary" href={resumeHref} target="_blank" rel="noopener noreferrer">
                  <Download /> Download CV<span className="sr-only"> (PDF, opens in a new tab)</span>
                </a>
              ) : (
                <a className="btn btn-secondary" href="#contact">Get in touch</a>
              )}
            </div>
            <ul className="hero-links rise" style={stagger(5)} aria-label="Other profiles">
              {isHttpUrl(github) ? (
                <li><a href={github} target="_blank" rel="noopener noreferrer"><Code /> GitHub<span className="sr-only"> (opens in a new tab)</span></a></li>
              ) : null}
              {isHttpUrl(linkedin) ? (
                <li><a href={linkedin} target="_blank" rel="noopener noreferrer"><Profile /> LinkedIn<span className="sr-only"> (opens in a new tab)</span></a></li>
              ) : null}
              {email && isEmail(email) ? (
                <li><a href={"mailto:" + email}><Mail /> Email me</a></li>
              ) : null}
            </ul>
            {profile.location ? <p className="hero-location rise" style={stagger(5)}><Pin /> Based in {profile.location}</p> : null}
          </div>

          {featuredProject ? (
            <div className="hero-visual vp-hero-visual rise" style={stagger(2)}>
              <div className="vp-visual-stage">
                <div className="vp-visual-halo" aria-hidden="true" />
                <div className="vp-float-chip vp-float-top" aria-hidden="true">✦ Featured project</div>
                <article className="vp-showcase">
                  <div className="vp-windowbar">
                    <span className="vp-traffic" aria-hidden="true"><i /><i /><i /></span>
                    <span className="vp-window-title">{featuredProject.title}</span>
                    <span className="vp-window-live"><span /> Real project</span>
                  </div>
                  <ProjectCover project={featuredProject} idPrefix="vp-hero" priority />
                  <div className="vp-showcase-footer">
                    <div className="vp-showcase-info">
                      <span className="vp-mini-label">FEATURED WORK · {featuredProject.status === "completed" ? "COMPLETED" : "IN PROGRESS"}</span>
                      <strong>{featuredProject.title}</strong>
                      <span>{featuredProject.technologies.slice(0, 3).join(" · ")}</span>
                    </div>
                    <div className="vp-showcase-actions">
                      {demoUrl ? <a href={demoUrl} className="vp-demo-link" target="_blank" rel="noopener noreferrer">Live demo <ArrowUpRight /><span className="sr-only"> (opens in a new tab)</span></a> : null}
                      {codeUrl ? <a href={codeUrl} className="vp-code-link" target="_blank" rel="noopener noreferrer" aria-label={"View " + featuredProject.title + " source code"}><Code /></a> : null}
                    </div>
                  </div>
                </article>
                <div className="vp-float-chip vp-float-bottom" aria-hidden="true">✳ Built to ship, built to learn</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
