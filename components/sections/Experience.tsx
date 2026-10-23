import { ExternalLink } from "@/components/ui/ExternalLink";
import { Reveal } from "@/components/ui/Reveal";
import type { ExperienceEntry } from "@/data/types";
import { isHttpUrl } from "@/lib/utils";

export function Experience({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="container">
        <div className="section-head">
          <h2 id="experience-title">Experience</h2>
        </div>
        <Reveal>
          <ol className="timeline">
            {entries.map((entry) => (
              <li key={`${entry.organization}-${entry.role}`}>
                <p className="label">{entry.dates}</p>
                <div>
                  <h3>{entry.role}</h3>
                  <p style={{ margin: "0 0 var(--space-3)" }}>
                    {isHttpUrl(entry.url) ? (
                      <ExternalLink href={entry.url}>{entry.organization}</ExternalLink>
                    ) : (
                      entry.organization
                    )}
                  </p>
                  {entry.description ? <p>{entry.description}</p> : null}
                  {entry.responsibilities && entry.responsibilities.length > 0 ? (
                    <ul className="plain">
                      {entry.responsibilities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {entry.accomplishments && entry.accomplishments.length > 0 ? (
                    <ul className="plain">
                      {entry.accomplishments.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {entry.technologies && entry.technologies.length > 0 ? (
                    <ul className="tag-list" style={{ marginTop: "var(--space-3)" }}>
                      {entry.technologies.map((tech) => (
                        <li key={tech} className="badge">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
