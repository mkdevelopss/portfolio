import type { CSSProperties } from "react";

interface StatsProps {
  repoCount: number | null;
  completed: number;
  technologies: number;
}

/** Only exact counts that come straight from the data on this site. */
export function Stats({ repoCount, completed, technologies }: StatsProps) {
  const items = [
    ...(repoCount !== null ? [{ value: String(repoCount), label: "public repositories featured here" }] : []),
    { value: String(completed), label: "completed projects on this page" },
    { value: String(technologies), label: "technologies used across projects" },
    { value: "AI/ML", label: "internship at Devsinc, Lahore" },
  ];
  return (
    <div className="container">
      <dl className="stats" style={{ "--cols": items.length } as CSSProperties}>
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
