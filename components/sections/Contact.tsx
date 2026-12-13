import { ContactForm } from "@/components/sections/ContactForm";
import { env, features } from "@/lib/env";
import { CopyButton } from "@/components/ui/CopyButton";
import { ArrowUpRight, Download, Mail } from "@/components/ui/Icons";
import { profile } from "@/data/profile";
import { isEmail, isHttpUrl } from "@/lib/utils";

function Waves() {
  return (
    <svg
      aria-hidden="true"
      className="contact-waves"
      viewBox="0 0 1440 640"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="contact-ink">
          <stop stopColor="#4ebfff" />
          <stop offset=".18" stopColor="#9261ff" />
          <stop offset=".38" stopColor="#ba75ff" stopOpacity="0" />
          <stop offset=".62" stopColor="#55aeff" stopOpacity="0" />
          <stop offset=".82" stopColor="#627fff" />
          <stop offset="1" stopColor="#ed84ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#contact-ink)" strokeWidth="1">
        {Array.from({ length: 42 }, (_, i) => (
          <path
            key={i}
            opacity={0.68 - i * 0.012}
            d={`M-40 ${126 + i * 9} C180 ${50 + i * 14} 190 ${540 - i * 9} 475 ${490 + i * 2} S1050 ${50 + i * 14} 1190 ${265 + i * 6} S1380 ${505 - i * 11} 1500 ${195 + i * 8}`}
          />
        ))}
      </g>
    </svg>
  );
}

export function Contact({ resumeHref }: { resumeHref?: string }) {
  const { email, github, linkedin } = profile.links;
  const hasForm = features.email || features.database || env.demoMode;
  return (
    <section id="contact" className="closing" aria-labelledby="contact-title">
      <Waves />
      <div className="container closing-content">
        <div className="closing-status">
          {profile.availability.open && (
            <span className="signal">Available for work</span>
          )}
          {profile.location && <span>{profile.location}</span>}
        </div>
        <h2 id="contact-title">
          Let&rsquo;s build
          <br />
          <span>something together.</span>
        </h2>
        <p className="closing-note">
          Have a project in mind or a role on your team?
          <br />
          Tell me what you&rsquo;re working on.
        </p>
        {email && isEmail(email) && (
          <div className="closing-mail">
            <a
              id="contact-email-text"
              aria-label={`Email ${email}`}
              href={`mailto:${email}`}
            >
              <Mail />
              {email}
              <ArrowUpRight />
            </a>
            <CopyButton
              text={email}
              targetId="contact-email-text"
              label="Copy email address"
            />
          </div>
        )}
        <div className="closing-links">
          <a href="/pilot">Plan a pilot <ArrowUpRight /></a>
          {github && isHttpUrl(github) && (
            <a href={github} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight />
            </a>
          )}
          {linkedin && isHttpUrl(linkedin) && (
            <a href={linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
          )}
          {resumeHref && (
            <a href={resumeHref} download>
              Download CV <Download />
            </a>
          )}
        </div>
        {hasForm && (
          <details className="closing-form">
            <summary>Send a message here</summary>
            <ContactForm email={email} />
          </details>
        )}
      </div>
    </section>
  );
}
