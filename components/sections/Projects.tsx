"use client";

import { useState } from "react";
import Link from "next/link";
import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProjectCover } from "@/components/visuals/ProjectCover";
import { categoryLabels } from "@/data/projects";
import type { Project, ProjectCategory } from "@/data/types";
import { isHttpUrl } from "@/lib/utils";

type Filter = "all" | "live" | ProjectCategory;

function Tags({ project, max }: { project: Project; max: number }) {
  const tags = project.technologies.length > 0 ? project.technologies : project.features;
  if (tags.length === 0) return null;
  const shown = tags.slice(0, max);
  return (
    <ul className="tag-list" aria-label={project.technologies.length > 0 ? "Technologies" : "Features"}>
      {shown.map((tag) => (
        <li key={tag} className="badge">
          {tag}
        </li>
      ))}
      {tags.length > max ? <li className="badge">+{tags.length - max}</li> : null}
    </ul>
  );
}

function Links({ project, onOpen, primary }: { project: Project; onOpen: (p: Project) => void; primary?: boolean }) {
  const repo = isHttpUrl(project.repoUrl) ? project.repoUrl : undefined;
  const demo = isHttpUrl(project.demoUrl) ? project.demoUrl : undefined;
  return (
    <div className="row-actions">
      <button type="button" className={primary ? "btn btn-primary" : "btn btn-ghost"} onClick={() => onOpen(project)}>
        Quick view<span className="sr-only"> for {project.title}</span> <ArrowRight />
      </button>
      <Link className="vp-case-link" href={`/projects/${project.slug}`}>
        Case study <ArrowUpRight />
      </Link>
      {demo ? (
        <a className="text-link visit" href={demo} target="_blank" rel="noopener noreferrer">
          Visit site <ArrowUpRight />
          <span className="sr-only"> of {project.title} (opens in a new tab)</span>
        </a>
      ) : null}
      {repo ? (
        <a className="text-link" href={repo} target="_blank" rel="noopener noreferrer">
          Code <ArrowUpRight />
          <span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      ) : null}
    </div>
  );
}

export function Projects({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);

  const categories = (Object.keys(categoryLabels) as ProjectCategory[]).filter((category) =>
    projects.some((project) => project.category === category),
  );
  const needle = query.trim().toLowerCase();
  const visible = projects.filter((project) => {
    if (filter === "live" && !isHttpUrl(project.demoUrl)) return false;
    if (filter !== "live" && filter !== "all" && project.category !== filter) return false;
    if (!needle) return true;
    return [project.title, project.summary, project.category, ...project.technologies, ...project.features]
      .join(" ").toLowerCase().includes(needle);
  });
  const featured = visible.filter((project) => project.featured);
  const remaining = visible.filter((project) => !project.featured);
  const supporting = filter === "all" && !needle && !expanded ? remaining.slice(0, 6) : remaining;

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Project archive</p>
            <h2 id="projects-title">Selected work<span className="vp-project-total"> ({projects.length})</span></h2>
            <p>
              Visit a live site or open a case study to see how I built it.
            </p>
          </div>
          {categories.length > 1 ? (
            <div className="filters" role="group" aria-label="Filter projects by category">
              <button type="button" className="chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
                All ({projects.length})
              </button>
              <button type="button" className="chip" aria-pressed={filter === "live"} onClick={() => setFilter("live")}>
                Live sites ({projects.filter(p => isHttpUrl(p.demoUrl)).length})
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="chip"
                  aria-pressed={filter === category}
                  onClick={() => setFilter(category)}
                >
                  {categoryLabels[category]} ({projects.filter((project) => project.category === category).length})
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="vp-project-tools">
          <label className="vp-project-search">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 5 5" /></svg>
            <span className="sr-only">Search projects</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by project, technology, or keyword…"
              aria-label="Search projects by title, technology, or keyword" />
          </label>
          {query ? <button className="vp-clear-search" type="button" onClick={() => setQuery("")}>Clear search</button> : null}
        </div>
        <p className="label project-count" role="status" aria-live="polite" aria-atomic="true">
          Showing {featured.length + supporting.length} of {projects.length} {projects.length === 1 ? "project" : "projects"}
        </p>

        {featured.length > 0 ? (
          <div className="featured">
            {featured.map((project) => (
              <Reveal key={project.slug}>
                <article className="feature spot">
                  <div className="feature-cover">
                    <Link className="work-preview" href={`/projects/${project.slug}`} aria-label={`Explore ${project.title}`}>
                      <ProjectCover project={project} idPrefix="feature" />
                    </Link>
                  </div>
                  <div className="feature-copy">
                    <div className="meta-row">
                      <StatusBadge status={project.status} />
                      <span className="label">{categoryLabels[project.category]}</span>
                    </div>
                    <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
                    <p>{project.summary}</p>
                    <Tags project={project} max={6} />
                    <Links project={project} onOpen={setSelected} primary />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : null}

        {supporting.length > 0 ? (
          <>
            {featured.length > 0 ? (
              <div className="more-head">
                <h3>More projects</h3>
              </div>
            ) : null}
            <div className="card-grid">
              {supporting.map((project) => (
                <Reveal key={project.slug}>
                  <article className="card spot">
                    <Link className="work-preview" href={`/projects/${project.slug}`} aria-label={`Explore ${project.title}`}>
                      <ProjectCover project={project} idPrefix="card" />
                    </Link>
                    <div className="card-body">
                      <div className="meta-row">
                        <StatusBadge status={project.status} />
                        <span className="label">{categoryLabels[project.category]}</span>
                      </div>
                      <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
                      <p>{project.summary}</p>
                      <Tags project={project} max={4} />
                      <Links project={project} onOpen={setSelected} />
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </>
        ) : null}

        {remaining.length > supporting.length && (
          <button className="btn btn-secondary archive-more" type="button" onClick={() => setExpanded(true)}>
            Show {remaining.length - supporting.length} more projects <ArrowRight />
          </button>
        )}
        {visible.length === 0 ? (
          <div className="vp-empty-results" role="status">
            <strong>No matching projects</strong>
            <p>Try a different technology, keyword, or category.</p>
            <button type="button" className="btn btn-secondary" onClick={() => { setFilter("all"); setQuery(""); }}>Show all projects</button>
          </div>
        ) : null}
      </div>

      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
