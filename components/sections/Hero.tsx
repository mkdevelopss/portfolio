import type { CSSProperties } from "react";
import { AskPanel } from "@/components/sections/AskPanel";
import { profile } from "@/data/profile";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero({ resumeHref }: { resumeHref?: string }) {
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  return (
    <div id="top" className="hero">
      <div className="container">
        <div className="hero-grid">
          <div>
            <p className="label rise" style={stagger(0)}>
              {profile.title}
            </p>
            <h1 className="rise" style={stagger(1)}>
              {first}
              {last ? (
                <>
                  <br />
                  {last}
                </>
              ) : null}
              <span className="dot">.</span>
            </h1>
            <p className="hero-title rise" style={stagger(2)}>
              {profile.headline}
            </p>
            <p className="hero-intro rise" style={stagger(3)}>
              {profile.intro}
            </p>
            <p className="availability rise" style={stagger(4)} data-open={profile.availability.open}>
              {profile.availability.text}
            </p>
            <div className="hero-ctas rise" style={stagger(5)}>
              <a className="btn btn-primary" href="#projects">
                View projects
              </a>
              <a className="btn btn-secondary" href="#contact">
                Get in touch
              </a>
              {resumeHref ? (
                <a className="btn btn-secondary" href={resumeHref} target="_blank" rel="noopener noreferrer">
                  Download CV<span className="sr-only"> (PDF, opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="rise" style={stagger(3)}>
            <AskPanel name={profile.name} />
          </div>
        </div>
      </div>
      <div className="ruler" aria-hidden="true" />
    </div>
  );
}
