"use client";

import { useState } from "react";
import { ProjectDialog } from "@/components/projects/ProjectDialog";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { Reveal } from "@/components/ui/Reveal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";
import { categoryLabels } from "@/data/projects";
import type { Project, ProjectCategory } from "@/data/types";
import { isHttpUrl } from "@/lib/utils";

type Filter = "all" | ProjectCategory;

interface ProjectsProps {
  projects: Project[];
}

function Tags({ project }: { project: Project }) {
  const tags = project.technologies.length > 0 ? project.technologies : project.features.slice(0, 4);
  if (tags.length === 0) return null;
  return (
    <ul className="tag-list" aria-label={project.technologies.length > 0 ? "Technologies" : "Features"}>
      {tags.map((tag) => (
        <li key={tag} className="badge">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function Actions({ project, onOpen }: { project: Project; onOpen: (project: Project) => void }) {
  const repo = isHttpUrl(project.repoUrl) ? project.repoUrl : undefined;
  const demo = isHttpUrl(project.demoUrl) ? project.demoUrl : undefined;
  return (
    <div className="row-actions">
      <button type="button" className="btn btn-secondary" onClick={() => onOpen(project)}>
        Read case study
        <span className="sr-only"> for {project.title}</span>
      </button>
      {repo ? <ExternalLink href={repo}>Source code</ExternalLink> : null}
      {demo ? <ExternalLink href={demo}>Live demo</ExternalLink> : null}
    </div>
  );
}

export function Projects({ projects }: ProjectsProps) {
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
          <h2 id="projects-title">Projects</h2>
          <span className="label" aria-live="polite">
            {visible.length} {visible.length === 1 ? "project" : "projects"}
          </span>
        </div>

        {categories.length > 1 ? (
          <div className="filters" role="group" aria-label="Filter projects by category">
            <button
              type="button"
              className="chip"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className="chip"
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
              >
                {categoryLabels[category]}
              </button>
            ))}
          </div>
        ) : null}

        {featured.length > 0 ? (
          <div className="feature-list">
            {featured.map((project, index) => (
              <Reveal key={project.slug}>
                <article className="feature">
                  <div className="feature-visual">
                    <ProjectVisual project={project} priority={index === 0} />
                  </div>
                  <div className="feature-copy">
                    <div className="feature-meta">
                      <StatusBadge status={project.status} />
                      <span className="label">{categoryLabels[project.category]}</span>
                      {project.context ? <span className="label">{project.context}</span> : null}
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                    <Tags project={project} />
                    <Actions project={project} onOpen={setSelected} />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : null}

        {supporting.length > 0 ? (
          <>
            {featured.length > 0 ? <p className="label card-grid-title">More projects</p> : null}
            <div className="card-grid" style={featured.length === 0 ? { marginTop: 0 } : undefined}>
              {supporting.map((project) => (
                <Reveal key={project.slug}>
                  <article className="card" style={{ height: "100%" }}>
                    <div className="feature-meta">
                      <StatusBadge status={project.status} />
                      <span className="label">{categoryLabels[project.category]}</span>
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                    <Tags project={project} />
                    <Actions project={project} onOpen={setSelected} />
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
