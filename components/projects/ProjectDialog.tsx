"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ProjectCover } from "@/components/visuals/ProjectCover";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { categoryLabels } from "@/data/projects";
import type { Project } from "@/data/types";
import { isHttpUrl } from "@/lib/utils";

interface ProjectDialogProps {
  project: Project | null;
  onClose: () => void;
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="plain">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Case study in a native dialog: focus is trapped, Escape closes, focus returns to the trigger. */
export function ProjectDialog({ project, onClose }: ProjectDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  const titleId = "project-dialog-title";
  const repo = isHttpUrl(project?.repoUrl) ? project?.repoUrl : undefined;
  const demo = isHttpUrl(project?.demoUrl) ? project?.demoUrl : undefined;

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {project ? (
        <div className="dialog-inner">
          <div className="dialog-top">
            <div>
              <div className="meta-row">
                <StatusBadge status={project.status} />
                <span className="label">{categoryLabels[project.category]}</span>
                {project.context ? <span className="label">{project.context}</span> : null}
              </div>
              <h2 id={titleId}>{project.title}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={() => ref.current?.close()}>
              Close
            </button>
          </div>

          <div className="dialog-scroll">
            <ProjectCover project={project} idPrefix="dialog" />
            <p className="dialog-lead">{project.summary}</p>

            {project.problem ? (
              <Block title="Problem">
                <p>{project.problem}</p>
              </Block>
            ) : null}
            {project.motivation ? (
              <Block title="Motivation">
                <p>{project.motivation}</p>
              </Block>
            ) : null}
            {project.audience ? (
              <Block title="Who it is for">
                <p>{project.audience}</p>
              </Block>
            ) : null}
            {project.solution ? (
              <Block title="Solution">
                <p>{project.solution}</p>
              </Block>
            ) : null}
            {project.features.length > 0 ? (
              <Block title="Key features">
                <List items={project.features} />
              </Block>
            ) : null}
            {project.technologies.length > 0 ? (
              <Block title="Technologies">
                <ul className="tag-list">
                  {project.technologies.map((tech) => (
                    <li key={tech} className="badge">
                      {tech}
                    </li>
                  ))}
                </ul>
              </Block>
            ) : null}
            {project.contribution ? (
              <Block title="My contribution">
                <p>{project.contribution}</p>
              </Block>
            ) : null}
            {project.challenges && project.challenges.length > 0 ? (
              <Block title="Technical challenges">
                <List items={project.challenges} />
              </Block>
            ) : null}
            {project.decisions && project.decisions.length > 0 ? (
              <Block title="Engineering decisions">
                <List items={project.decisions} />
              </Block>
            ) : null}
            {project.learned && project.learned.length > 0 ? (
              <Block title="What I learned">
                <List items={project.learned} />
              </Block>
            ) : null}
            {project.results && project.results.length > 0 ? (
              <Block title="Results">
                <List items={project.results} />
              </Block>
            ) : null}

            <div className="vp-dialog-case-action"><Link className="btn btn-primary" href={`/projects/${project.slug}`} onClick={() => ref.current?.close()}>Read complete case study →</Link></div>
            {repo || demo ? (
              <div className="row-actions">
                {repo ? <ExternalLink href={repo}>Source code</ExternalLink> : null}
                {demo ? <ExternalLink href={demo}>Live demo</ExternalLink> : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
