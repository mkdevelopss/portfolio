import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";

export function About() {
  const [first, ...rest] = profile.name.split(" ");
  const initials = [first, rest[rest.length - 1]].filter(Boolean).map((part) => part[0]);

  return (
    <section id="about" className="section section-alt" aria-labelledby="about-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">About</p>
            <h2 id="about-title">The person behind the code</h2>
          </div>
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
                <div className="portrait" aria-hidden="true">
                  <span className="portrait-mono">
                    {initials[0]}
                    <span>{initials[1] ?? ""}</span>
                  </span>
                  <span className="portrait-caption">
                    <span>{profile.location}</span>
                    <span>UMT · Devsinc</span>
                  </span>
                </div>
              )}
            </div>

            <div className="about-copy">
              {profile.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}

              <ul className="principles">
                {profile.principles.map((principle) => (
                  <li key={principle.title} className="spot">
                    <h3>{principle.title}</h3>
                    <p>{principle.body}</p>
                  </li>
                ))}
              </ul>

              {profile.learningInterests.length > 0 ? (
                <div className="interests">
                  <span className="label">Currently exploring</span>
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
                <div className="interests">
                  <span className="label">Certifications</span>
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
                <div className="interests">
                  <span className="label">Achievements</span>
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
