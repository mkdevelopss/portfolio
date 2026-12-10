import type { CSSProperties } from "react";
import { skillGroups } from "@/data/skills";

interface StatsProps {
  repoCount: number | null;
  projectCount: number;
  completed: number;
  technologies: number;
}

/** All numbers are computed from actual portfolio records, not invented metrics. */
export function Stats({ repoCount, projectCount, completed, technologies }: StatsProps) {
  const skills = skillGroups.reduce((sum, group) => sum + group.items.length, 0);
  const items = [
    { value: String(projectCount), label: "Projects", icon: "⌘" },
    { value: String(skills), label: "Documented skills", icon: "◈" },
    { value: String(completed), label: "Completed projects", icon: "✓" },
    ...(repoCount !== null
      ? [{ value: String(repoCount), label: "Featured repositories", icon: "⌁" }]
      : [{ value: String(technologies), label: "Technologies in projects", icon: "✳" }]),
  ];
  return (
    <div className="container vp-stats-wrap">
      <dl className="stats vp-stats" style={{ "--cols": items.length } as CSSProperties}>
        {items.map((item) => (
          <div key={item.label}>
            <span className="vp-stat-icon" aria-hidden="true">{item.icon}</span>
            <dd>{item.value}</dd>
            <dt>{item.label}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
