import type { CSSProperties } from "react";
import { AskPanel } from "@/components/sections/AskPanel";
import { ArrowRight, Code, Download, Mail, Profile } from "@/components/ui/Icons";
import { NeuralCanvas } from "@/components/visuals/NeuralCanvas";
import { profile } from "@/data/profile";
import { isEmail, isHttpUrl } from "@/lib/utils";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero({ resumeHref }: { resumeHref?: string }) {
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");
  const { email, github, linkedin } = profile.links;

  return (
    <div id="top" className="hero">
      <div className="hero-bg" aria-hidden="true">
        <NeuralCanvas />
      </div>
      <div className="container">
        <div className="hero-grid">
          <div>
            {profile.availability.open ? (
              <p className="availability rise" style={stagger(0)}>
                <span className="dot" aria-hidden="true" />
                {profile.availability.text}
              </p>
            ) : null}
            <h1 className="rise" style={stagger(1)}>
              {first}
              {last ? (
                <>
                  <br />
                  <span className="accent">{last}</span>
                </>
              ) : null}
            </h1>
            <p className="hero-title rise" style={stagger(2)}>
              I build <em>machine learning models</em> and the full-stack apps that put them to use.
            </p>
            <p className="hero-intro rise" style={stagger(3)}>
              {profile.intro}
            </p>
            <div className="hero-ctas rise" style={stagger(4)}>
              <a className="btn btn-primary" href="#projects">
                See my work <ArrowRight />
              </a>
              {resumeHref ? (
                <a className="btn btn-secondary" href={resumeHref} target="_blank" rel="noopener noreferrer">
                  <Download /> Download CV<span className="sr-only"> (PDF, opens in a new tab)</span>
                </a>
              ) : (
                <a className="btn btn-secondary" href="#contact">
                  Get in touch
                </a>
              )}
            </div>
            <ul className="hero-links rise" style={stagger(5)} aria-label="Elsewhere">
              {isHttpUrl(github) ? (
                <li>
                  <a href={github} target="_blank" rel="noopener noreferrer">
                    <Code /> GitHub<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ) : null}
              {isHttpUrl(linkedin) ? (
                <li>
                  <a href={linkedin} target="_blank" rel="noopener noreferrer">
                    <Profile /> LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ) : null}
              {email && isEmail(email) ? (
                <li>
                  <a href={`mailto:${email}`}>
                    <Mail /> {email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="rise" style={stagger(3)}>
            <AskPanel name={profile.name} />
          </div>
        </div>
      </div>
    </div>
  );
}
