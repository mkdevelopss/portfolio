import Link from "next/link";
import { Atmosphere } from "@/components/experience/Atmosphere";
import type { CSSProperties } from "react";
import { ArrowRight, Code, Download, Mail, Pin, Profile } from "@/components/ui/Icons";
import { Showcase } from "./Showcase";
import type { Project } from "@/data/types";
import { profile } from "@/data/profile";
import { isEmail, isHttpUrl } from "@/lib/utils";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero({
  resumeHref,
  projectCount,
  liveProjects,
}: {
  resumeHref?: string;
  projectCount: number;
  liveProjects: Project[];
}) {
  const { email, github, linkedin } = profile.links;
  return (
    <section id="top" className="hero vp-hero" aria-label="Introduction">
      <Atmosphere />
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
              {profile.name.split(" ")[0]}<br/>
              <span className="accent">{profile.name.split(" ").slice(1).join(" ")}.</span>
            </h1>
            <p className="hero-intro rise" style={stagger(3)}>I build software for everyday decisions, from finding a repair shop in Lahore to getting a dinner order to the right table.</p>
            <p className="hero-title rise" style={stagger(3)}>BS Software Engineering at UMT · AI/ML experience at Devsinc</p>
            <div className="hero-ctas rise" style={stagger(4)}>
              <a className="btn btn-primary" href="#projects">
                View {projectCount} projects <ArrowRight />
              </a>
              <Link className="btn btn-secondary" href="/recruiter">Recruiter view</Link>
              {resumeHref ? (
                <a className="btn cv-action" href={resumeHref} target="_blank" rel="noopener noreferrer">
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

          <Showcase projects={liveProjects} />
        </div>
      </div>
    </section>
  );
}
