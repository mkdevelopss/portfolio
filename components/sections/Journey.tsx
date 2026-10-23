import { Reveal } from "@/components/ui/Reveal";
import type { EducationEntry, ExperienceEntry } from "@/data/types";

interface JourneyProps {
  experience: ExperienceEntry[];
  education: EducationEntry[];
}

/** Experience and education on one timeline, newest first. */
export function Journey({ experience, education }: JourneyProps) {
  if (experience.length === 0 && education.length === 0) return null;

  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Journey</p>
            <h2 id="experience-title">Experience and education</h2>
          </div>
        </div>
        <Reveal>
          <ol className="journey">
            {experience.map((e) => (
              <li key={`${e.organization}-${e.role}`} data-kind="work">
                <span className="journey-when">{e.dates}</span>
                <div className="journey-card spot">
                  <h3>{e.role}</h3>
                  <p className="journey-org">{e.organization}</p>
                  {e.description ? <p>{e.description}</p> : null}
                  {e.responsibilities && e.responsibilities.length > 0 ? (
                    <ul className="plain">
                      {e.responsibilities.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  ) : null}
                  {e.accomplishments && e.accomplishments.length > 0 ? (
                    <ul className="plain">
                      {e.accomplishments.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  ) : null}
                  {e.technologies && e.technologies.length > 0 ? (
                    <ul className="tag-list">
                      {e.technologies.map((t) => (
                        <li key={t} className="badge">
                          {t}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
            {education.map((e) => (
              <li key={e.institution} data-kind="education">
                <span className="journey-when">{e.dates}</span>
                <div className="journey-card spot">
                  <h3>
                    {e.degree} {e.field}
                  </h3>
                  <p className="journey-org">{e.institution}</p>
                  {e.coursework.length > 0 ? (
                    <>
                      <p>Relevant coursework</p>
                      <ul className="tag-list">
                        {e.coursework.map((c) => (
                          <li key={c} className="badge">
                            {c}
                          </li>
                        ))}
                      </ul>
                    </>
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
