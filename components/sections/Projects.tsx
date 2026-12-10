"use client";

import { useState } from "react";
import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProjectCover } from "@/components/visuals/ProjectCover";
import { categoryLabels } from "@/data/projects";
import type { Project, ProjectCategory } from "@/data/types";
import { isHttpUrl } from "@/lib/utils";

type Filter = "all" | ProjectCategory;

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
        Project details<span className="sr-only"> for {project.title}</span> <ArrowRight />
      </button>
      {demo ? (
        <a className="text-link" href={demo} target="_blank" rel="noopener noreferrer">
          Live demo <ArrowUpRight />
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
  const [selected, setSelected] = useState<Project | null>(null);

  const categories = (Object.keys(categoryLabels) as ProjectCategory[]).filter((category) =>
    projects.some((project) => project.category === category),
  );
  const visible = projects.filter((project) => filter === "all" || project.category === filter);
  const featured = visible.filter((project) => project.featured);
  const supporting = visible.filter((project) => !project.featured);

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2 id="projects-title">Projects</h2>
            <p>
              From LLM apps and deep learning experiments to systems code in C. Each one is labelled
              completed, in progress or planned.
            </p>
          </div>
          {categories.length > 1 ? (
            <div className="filters" role="group" aria-label="Filter projects by category">
              <button type="button" className="chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
                All ({projects.length})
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
        <p className="label project-count" role="status" aria-live="polite" aria-atomic="true">
          Showing {visible.length} of {projects.length} {projects.length === 1 ? "project" : "projects"}
        </p>

        {featured.length > 0 ? (
          <div className="featured">
            {featured.map((project, index) => (
              <Reveal key={project.slug}>
                <article className="feature spot">
                  <div className="feature-cover">
                    <ProjectCover project={project} idPrefix="feature" priority={index === 0} />
                  </div>
                  <div className="feature-copy">
                    <div className="meta-row">
                      <StatusBadge status={project.status} />
                      <span className="label">{categoryLabels[project.category]}</span>
                    </div>
                    <h3>{project.title}</h3>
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
                <h3>More projects ({supporting.length})</h3>
              </div>
            ) : null}
            <div className="card-grid">
              {supporting.map((project) => (
                <Reveal key={project.slug}>
                  <article className="card spot">
                    <ProjectCover project={project} idPrefix="card" />
                    <div className="card-body">
                      <div className="meta-row">
                        <StatusBadge status={project.status} />
                        <span className="label">{categoryLabels[project.category]}</span>
                      </div>
                      <h3>{project.title}</h3>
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

        {visible.length === 0 ? <p className="empty-state">No projects in this category yet.</p> : null}
      </div>

      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
