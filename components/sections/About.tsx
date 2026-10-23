import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";

export function About() {
  const [first, ...rest] = profile.name.split(" ");
  const initials = [first, rest[rest.length - 1]].filter(Boolean).map((part) => part[0]);

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <div className="section-head">
          <h2 id="about-title">About</h2>
        </div>
        <Reveal>
          <div className="about-grid">
            <div>
              {profile.avatar ? (
                <Image
                  className="avatar"
                  src={profile.avatar.src}
                  alt={profile.avatar.alt}
                  width={profile.avatar.width}
                  height={profile.avatar.height}
                />
              ) : (
                <div className="monogram" aria-hidden="true">
                  {initials[0]}
                  <span>{initials[1] ?? ""}</span>
                </div>
              )}
              <dl className="facts">
                {profile.education.map((entry) => (
                  <div key={entry.institution}>
                    <dt>Education</dt>
                    <dd>
                      {entry.degree} {entry.field}, {entry.institution}. {entry.dates}.
                    </dd>
                  </div>
                ))}
                {profile.location ? (
                  <div>
                    <dt>Location</dt>
                    <dd>{profile.location}</dd>
                  </div>
                ) : null}
                {profile.education[0]?.coursework.length ? (
                  <div>
                    <dt>Coursework</dt>
                    <dd>{profile.education[0].coursework.join(", ")}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="about-copy">
              {profile.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              <ul className="principles">
                {profile.principles.map((principle) => (
                  <li key={principle.title}>
                    <h3>{principle.title}</h3>
                    <p>{principle.body}</p>
                  </li>
                ))}
              </ul>

              {profile.learningInterests.length > 0 ? (
                <div style={{ marginTop: "var(--space-6)" }}>
                  <p className="label" style={{ marginBottom: "var(--space-3)" }}>
                    Learning interests
                  </p>
                  <ul className="tag-list">
                    {profile.learningInterests.map((interest) => (
                      <li key={interest} className="badge">
                        {interest}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {profile.certifications.length > 0 ? (
                <div>
                  <p className="label" style={{ marginBottom: "var(--space-3)" }}>
                    Certifications
                  </p>
                  <ul className="tag-list">
                    {profile.certifications.map((item) => (
                      <li key={item} className="badge">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {profile.achievements.length > 0 ? (
                <div>
                  <p className="label" style={{ marginBottom: "var(--space-3)" }}>
                    Achievements
                  </p>
                  <ul className="tag-list">
                    {profile.achievements.map((item) => (
                      <li key={item} className="badge">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
