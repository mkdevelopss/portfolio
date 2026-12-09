import type { CSSProperties } from "react";
import { AskPanel } from "@/components/sections/AskPanel";
import { ArrowRight, Code, Download, Mail, Pin, Profile } from "@/components/ui/Icons";
import { ProfileCard } from "@/components/visuals/ProfileCard";
import { profile } from "@/data/profile";
import { isEmail, isHttpUrl } from "@/lib/utils";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero({ resumeHref }: { resumeHref?: string }) {
  const { email, github, linkedin } = profile.links;

  return (
    <div id="top" className="hero">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            {profile.availability.open ? (
              <p className="availability rise" style={stagger(0)}>
                <span className="dot" aria-hidden="true" />
                {profile.availability.text}
              </p>
            ) : null}
            <h1 className="rise" style={stagger(1)}>
              <span className="hero-greeting">Hi, I’m</span>
              <span className="accent">{profile.name}.</span>
            </h1>
            <p className="hero-title rise" style={stagger(2)}>
              {profile.title}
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
            {profile.location ? (
              <p className="hero-location rise" style={stagger(5)}>
                <Pin /> Based in {profile.location}
              </p>
            ) : null}
          </div>

          <div className="hero-visual rise" style={stagger(2)}>
            <ProfileCard
              name={profile.name}
              initials={profile.shortName}
              title={profile.title}
              location={profile.location}
            />
          </div>
        </div>

        <aside className="hero-assistant" aria-labelledby="assistant-intro-title">
          <div className="hero-assistant-copy">
            <p className="eyebrow">A portfolio you can talk to</p>
            <h2 id="assistant-intro-title">Curious about my work?</h2>
            <p>
              Ask about my projects, experience or the tools I use. My assistant answers from the
              information on this site.
            </p>
          </div>
          <AskPanel name={profile.name} />
        </aside>
      </div>
    </div>
  );
}
