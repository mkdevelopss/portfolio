import { ContactForm } from "@/components/sections/ContactForm";
import { CopyButton } from "@/components/ui/CopyButton";
import { ExternalLink } from "@/components/ui/ExternalLink";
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
        <div className="section-head">
          <h2 id="contact-title">Contact</h2>
        </div>
        <Reveal>
          <div className="contact-grid">
            <div className="contact-copy">
              <p>{profile.contact.invitation}</p>

              <dl className="contact-list">
                {email ? (
                  <div>
                    <dt>Email</dt>
                    <dd className="contact-email">
                      <a id="contact-email-text" className="link" href={`mailto:${email}`}>
                        {email}
                      </a>
                      <CopyButton text={email} targetId="contact-email-text" label="Copy email address" />
                    </dd>
                  </div>
                ) : null}
                {github ? (
                  <div>
                    <dt>GitHub</dt>
                    <dd>
                      <ExternalLink href={github}>{github.replace(/^https?:\/\/(www\.)?/, "")}</ExternalLink>
                    </dd>
                  </div>
                ) : null}
                {linkedin ? (
                  <div>
                    <dt>LinkedIn</dt>
                    <dd>
                      <ExternalLink href={linkedin}>muzammil-khalid</ExternalLink>
                    </dd>
                  </div>
                ) : null}
                {resumeHref ? (
                  <div>
                    <dt>CV</dt>
                    <dd>
                      <ExternalLink href={resumeHref}>Download CV (PDF)</ExternalLink>
                    </dd>
                  </div>
                ) : null}
                {profile.location ? (
                  <div>
                    <dt>Based in</dt>
                    <dd>{profile.location}</dd>
                  </div>
                ) : null}
              </dl>
              {profile.contact.preferences ? <p className="label">{profile.contact.preferences}</p> : null}
            </div>

            <ContactForm email={email} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
