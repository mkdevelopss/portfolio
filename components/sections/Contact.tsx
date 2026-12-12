import { ContactForm } from "@/components/sections/ContactForm";
import { env, features } from "@/lib/env";
import { CopyButton } from "@/components/ui/CopyButton";
import { Code, Download, Mail, Pin, Profile } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";
import { isEmail, isHttpUrl } from "@/lib/utils";

export function Contact({ resumeHref }: { resumeHref?: string }) {
  const email = isEmail(profile.links.email ?? "") ? profile.links.email : undefined;
  const github = isHttpUrl(profile.links.github) ? profile.links.github : undefined;
  const linkedin = isHttpUrl(profile.links.linkedin) ? profile.links.linkedin : undefined;

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <Reveal>
          <div className="contact-wrap">
            <div className="contact-grid">
              <div className="contact-copy">
                <p className="eyebrow">Contact</p>
                <h2 id="contact-title">Let&rsquo;s build something.</h2>
                <p>{profile.contact.invitation}</p>

                <ul className="contact-list">
                  {email ? (
                    <li className="contact-item">
                      <Mail />
                      <span className="contact-item-text">
                        <span className="label">Email</span>
                        <a id="contact-email-text" href={`mailto:${email}`}>
                          {email}
                        </a>
                      </span>
                      <CopyButton text={email} targetId="contact-email-text" label="Copy email address" />
                    </li>
                  ) : null}
                  {github ? (
                    <li className="contact-item">
                      <Code />
                      <span className="contact-item-text">
                        <span className="label">GitHub</span>
                        <a href={github} target="_blank" rel="noopener noreferrer">
                          {github.replace(/^https?:\/\/(www\.)?/, "")}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </span>
                    </li>
                  ) : null}
                  {linkedin ? (
                    <li className="contact-item">
                      <Profile />
                      <span className="contact-item-text">
                        <span className="label">LinkedIn</span>
                        <a href={linkedin} target="_blank" rel="noopener noreferrer">
                          in/muzammil-khalid
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </span>
                    </li>
                  ) : null}
                  {resumeHref ? (
                    <li className="contact-item">
                      <Download />
                      <span className="contact-item-text">
                        <span className="label">CV</span>
                        <a href={resumeHref} target="_blank" rel="noopener noreferrer">
                          Download CV (PDF)
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </span>
                    </li>
                  ) : null}
                  {profile.location ? (
                    <li className="contact-item">
                      <Pin />
                      <span className="contact-item-text">
                        <span className="label">Based in</span>
                        <span>{profile.location}</span>
                      </span>
                    </li>
                  ) : null}
                </ul>
                {profile.contact.preferences ? <p className="label">{profile.contact.preferences}</p> : null}
              </div>

              {features.email || features.database || env.demoMode ? (
                <ContactForm email={email} />
              ) : (
                <div className="form vp-direct-contact">
                  <span className="label">THE FASTEST WAY TO REACH ME</span>
                  <h3>Have an idea? Let&apos;s talk.</h3>
                  <p>I&apos;d love to hear about an internship, collaboration, or software project. Email me directly and I&apos;ll reply personally.</p>
                  {email ? (
                    <a className="btn btn-primary" href={`mailto:${email}?subject=Portfolio%20inquiry`}>
                      <Mail /> Send me an email
                    </a>
                  ) : <p>Contact details are being updated.</p>}
                  <p className="vp-contact-note">Direct email is available now. The on-site form will appear once secure message delivery is configured.</p>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
