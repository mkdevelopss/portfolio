import "server-only";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import type { Project } from "@/data/types";
import type { Repo } from "@/lib/github";
import { statusLabels } from "@/data/projects";

export interface Chunk {
  id: string;
  title: string;
  text: string;
  /** Extra words that help retrieval but are not shown to visitors. */
  keywords?: string;
}

/**
 * Turns the portfolio content into small passages for retrieval. This is the
 * "R" in the assistant's RAG: only these passages are given to the model.
 */
export function buildChunks(projects: Project[], repos: Repo[]): Chunk[] {
  const chunks: Chunk[] = [
    {
      id: "about",
      title: "About",
      text: [profile.name, profile.title, profile.intro, ...profile.about, `Location: ${profile.location}.`].join(" "),
    },
    {
      id: "contact",
      title: "Contact",
      text: `Contact ${profile.name} at ${profile.links.email}. GitHub: ${profile.links.github}. LinkedIn: ${profile.links.linkedin}. ${profile.availability.text}. ${profile.contact.invitation}`,
      keywords: "hire hiring available availability email reach contact freelance job",
    },
    ...profile.education.map((e, i) => ({
      id: `education-${i}`,
      title: "Education",
      text: `${e.degree} ${e.field} at ${e.institution}. ${e.dates}. Coursework: ${e.coursework.join(", ")}.`,
      keywords: "university degree study student graduate graduation education",
    })),
    ...experience.map((e, i) => ({
      id: `experience-${i}`,
      title: `Experience: ${e.organization}`,
      text: `${e.role} at ${e.organization}, ${e.dates}. ${e.description ?? ""} ${(e.responsibilities ?? []).join(" ")}`,
      keywords: "internship intern job work experience company",
    })),
    ...skillGroups.map((g) => ({
      id: `skills-${g.title}`,
      title: `Skills: ${g.title}`,
      text: `${g.items.map((s) => `${s.name}${s.note ? ` (${s.note})` : ""}`).join("; ")}.`,
      keywords: "skills skill technologies tools stack know",
    })),
    ...projects.map((p) => ({
      id: `project-${p.slug}`,
      title: `Project: ${p.title}`,
      text: [
        `${p.title} (${statusLabels[p.status]}).`,
        p.summary,
        p.problem,
        p.solution,
        p.features.length ? `Features: ${p.features.join("; ")}.` : "",
        p.technologies.length ? `Built with ${p.technologies.join(", ")}.` : "",
        p.contribution,
        p.results && p.results.length ? `Results: ${p.results.join(" ")}` : "",
        p.repoUrl ? `Code: ${p.repoUrl}.` : "",
        p.demoUrl ? `Live demo: ${p.demoUrl}.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    })),
  ];
  if (repos.length > 0) {
    chunks.push({
      id: "github",
      title: "GitHub repositories",
      text: `Public GitHub repositories at ${profile.links.github}: ${repos
        .slice(0, 20)
        .map((r) => `${r.name}${r.description ? ` (${r.description})` : ""}`)
        .join("; ")}.`,
    });
  }
  return chunks;
}

const stop = new Set(
  "a an the is are was were be to of and or in on at for with by from as it its this that what which who how does do did he his him you your me my i about tell can has have where when why whom whose there their they them now right currently use uses using any some more most work works working".split(
    " ",
  ),
);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length > 1 && !stop.has(t));
}

/** BM25 ranking over the passages. Small, fast and needs no embedding API. */
export function retrieve(query: string, chunks: Chunk[], k = 5): Chunk[] {
  const q = [...new Set(tokens(query))];
  if (q.length === 0) return chunks.slice(0, 2);
  const docs = chunks.map((c) => tokens(`${c.title} ${c.text} ${c.keywords ?? ""}`));
  const avg = docs.reduce((sum, d) => sum + d.length, 0) / docs.length;
  const df = new Map<string, number>();
  for (const term of q) df.set(term, docs.filter((d) => d.some((t) => t.startsWith(term))).length);

  const titles = chunks.map((c) => tokens(c.title));
  const scored = chunks.map((chunk, i) => {
    const d = docs[i];
    let score = 0;
    for (const term of q) {
      const tf = d.filter((t) => t.startsWith(term)).length;
      if (tf === 0) continue;
      const n = df.get(term) ?? 0;
      const idf = Math.log(1 + (chunks.length - n + 0.5) / (n + 0.5));
      score += idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * (d.length / avg))));
      // A question that names a project or section should land on that passage first.
      if (titles[i].some((t) => t.startsWith(term))) score += idf * 2;
    }
    return { chunk, score };
  });

  const ranked = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  return ranked.length > 0 ? ranked.slice(0, k).map((s) => s.chunk) : chunks.slice(0, 2);
}
