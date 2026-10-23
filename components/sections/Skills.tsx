import { Reveal } from "@/components/ui/Reveal";
import { skillGroups, skillStatusLabels } from "@/data/skills";
import type { SkillStatus } from "@/data/types";

export function Skills() {
  const statuses = Object.keys(skillStatusLabels) as SkillStatus[];

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <div className="section-head">
          <h2 id="skills-title">Skills</h2>
        </div>
        <p className="section-lede">
          Each label says where a skill comes from. Open an item to see how I have used it.
        </p>
        <ul className="legend" aria-label="What the labels mean">
          {statuses.map((status) => (
            <li key={status}>
              <strong>{skillStatusLabels[status].label}:</strong> {skillStatusLabels[status].basis}
            </li>
          ))}
        </ul>

        <Reveal>
          <div className="skills-grid">
            {skillGroups.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="skill-list">
                  {group.items.map((item) => (
                    <li key={item.name}>
                      {item.note ? (
                        <details className="skill">
                          <summary>
                            <span className="skill-name">{item.name}</span>
                            <span className="skill-tag">{skillStatusLabels[item.status].label}</span>
                          </summary>
                          <p>{item.note}</p>
                        </details>
                      ) : (
                        <div className="skill">
                          <div className="skill-row">
                            <span className="skill-name">{item.name}</span>
                            <span className="skill-tag">{skillStatusLabels[item.status].label}</span>
                          </div>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
