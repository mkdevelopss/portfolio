import { Reveal } from "@/components/ui/Reveal";
import { skillGroups, skillStatusLabels } from "@/data/skills";
import type { SkillStatus } from "@/data/types";

export function Skills() {
  const statuses = Object.keys(skillStatusLabels) as SkillStatus[];

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Toolbox</p>
            <h2 id="skills-title">Skills</h2>
            <p>No percentages. Each skill says where it comes from. Open one to see how I&rsquo;ve used it.</p>
          </div>
        </div>
        <ul className="legend" aria-label="What the markers mean">
          {statuses.map((status) => (
            <li key={status}>
              <span className="skill-key" data-status={status} aria-hidden="true" />
              <span>
                <strong>{skillStatusLabels[status].label}</strong>: {skillStatusLabels[status].basis}
              </span>
            </li>
          ))}
        </ul>

        <Reveal>
          <div className="skills-grid">
            {skillGroups.map((group) => (
              <div key={group.title} className="skill-card spot">
                <h3>{group.title}</h3>
                <ul className="skill-list">
                  {group.items.map((item) => {
                    const marker = (
                      <>
                        <span className="skill-key" data-status={item.status} aria-hidden="true" />
                        <span>{item.name}</span>
                        <span className="sr-only">({skillStatusLabels[item.status].label})</span>
                      </>
                    );
                    return (
                      <li key={item.name}>
                        {item.note ? (
                          <details className="skill">
                            <summary>{marker}</summary>
                            <p>{item.note}</p>
                          </details>
                        ) : (
                          <div className="skill">
                            <div className="skill-row">{marker}</div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
