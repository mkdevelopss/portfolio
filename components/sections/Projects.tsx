"use client";

import { useState } from "react";
import Link from "next/link";
import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { Continue, PreviewMode } from "@/components/projects/Reel";
import { CardPreview } from "@/components/projects/CardPreview";
import { tours } from "@/data/tours";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProjectCover } from "@/components/visuals/ProjectCover";
import { categoryLabels } from "@/data/projects";
import type { Project, ProjectCategory } from "@/data/types";
import { isHttpUrl } from "@/lib/utils";

type Filter = "all" | "films" | "live" | ProjectCategory;

export function Projects({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);

  const categories = (Object.keys(categoryLabels) as ProjectCategory[]).filter((category) =>
    projects.some((project) => project.category === category),
  );
  const needle = query.trim().toLowerCase();
  const visible = projects.filter((project) => {
    if (filter === "films" && !tours[project.slug]) return false;
    if (filter === "live" && !isHttpUrl(project.demoUrl)) return false;
    if (filter !== "live" && filter !== "films" && filter !== "all" && project.category !== filter)
      return false;
    if (!needle) return true;
    return [
      project.title,
      project.summary,
      project.category,
      ...project.technologies,
      ...project.features,
    ]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
  const ordered = [...visible.filter((p) => tours[p.slug]), ...visible.filter((p) => !tours[p.slug])];
  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: projects.length },
    {
      key: "live",
      label: "Live sites",
      count: projects.filter((p) => isHttpUrl(p.demoUrl)).length,
    },
    { key: "films", label: "With video", count: projects.filter((p) => tours[p.slug]).length },
    ...categories.map((key) => ({
      key,
      label: categoryLabels[key],
      count: projects.filter((p) => p.category === key).length,
    })),
  ];

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Muzammil Khalid / Portfolio</p>
            <h1 id="projects-title">
              Projects
              <span className="vp-project-total"> ({projects.length})</span>
            </h1>
          </div>
          <div className="archive-tools">
            <label className="vp-project-search">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.6" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setActive("");
                  setQuery(event.target.value);
                }}
                placeholder="Search projects or skills"
                aria-label="Search projects by title, technology, or keyword"
              />
            </label>
            <select
              value={filter}
              aria-label="Filter projects by category"
              onChange={(e) => {
                setActive("");
                setFilter(e.target.value as Filter);
              }}
            >
              {filters.map(({ key, label, count }) => (
                <option value={key} key={key}>
                  {label} ({count})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="preview-tools">
          <PreviewMode />
          <Link prefetch={false} className="compare-action" href="/compare">Compare projects →</Link>
          <Continue projects={projects} />
        </div>
        <div className="filters" role="group" aria-label="Filter projects by category">
          {filters.map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              className="chip"
              aria-pressed={filter === key}
              onClick={() => {
                setActive("");
                setFilter(key);
              }}
            >
              {label} ({count})
            </button>
          ))}
        </div>
        {ordered.length > 0 && (
          <ul className="catalogue">
            {ordered.map((project) => (
              <li key={project.slug}>
                <article className="archive-card">
                  {tours[project.slug] ? (
                    <CardPreview
                      project={project}
                      active={!selected && active === project.slug}
                      setActive={setActive}
                    />
                  ) : (
                    <button
                      type="button"
                      className="work-preview"
                      aria-label={`Preview ${project.title}`}
                      onClick={() => setSelected(project)}
                    >
                      <ProjectCover project={project} idPrefix="archive" />
                    </button>
                  )}
                  <div className="meta-row">
                    <StatusBadge status={project.status} />
                    <span className="label">{categoryLabels[project.category]}</span>
                  </div>
                  <h3>
                    <Link prefetch={false} href={`/projects/${project.slug}`}>
                      {project.title}
                    </Link>
                  </h3>
                  <p>{project.summary}</p>
                  <div className="archive-links">
                    <button type="button" onClick={() => setSelected(project)}>
                      Quick view
                      <span className="sr-only"> for {project.title}</span>
                    </button>
                    <Link prefetch={false} href={`/projects/${project.slug}`}>
                      Case study <ArrowRight />
                    </Link>
                    {isHttpUrl(project.demoUrl) && (
                      <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                        Visit site <ArrowUpRight />
                      </a>
                    )}
                    {isHttpUrl(project.repoUrl) && (
                      <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                        Code <ArrowUpRight />
                      </a>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
        {visible.length === 0 ? (
          <div className="vp-empty-results" role="status">
            <strong>No matching projects</strong>
            <p>Try a different technology, keyword, or category.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
            >
              Show all projects
            </button>
          </div>
        ) : null}
      </div>

      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
