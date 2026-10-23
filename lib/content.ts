import "server-only";
import { projects as baseProjects } from "@/data/projects";
import type { Project } from "@/data/types";
import { getRepos, type Repo, type RepoResult } from "@/lib/github";
import { getSettings, type SiteSettings } from "@/lib/store";

/** Applies admin edits (status, featured, hidden, summary) to the project list. */
export function applyProjectOverrides(settings: SiteSettings): Project[] {
  return baseProjects
    .filter((project) => !settings.projects[project.slug]?.hidden)
    .map((project) => {
      const o = settings.projects[project.slug];
      if (!o) return project;
      return {
        ...project,
        status: o.status ?? project.status,
        featured: o.featured ?? project.featured,
        summary: o.summary?.trim() ? o.summary.trim() : project.summary,
      };
    });
}

/** Pinned repos first, hidden repos removed, then most recently pushed. */
export function orderRepos(result: RepoResult, settings: SiteSettings): Repo[] {
  const hidden = new Set(settings.hiddenRepos);
  const pinned = settings.pinnedRepos;
  return result.repos
    .filter((repo) => !hidden.has(repo.name))
    .sort((a, b) => {
      const pa = pinned.indexOf(a.name);
      const pb = pinned.indexOf(b.name);
      if (pa !== -1 || pb !== -1) return (pa === -1 ? 1e9 : pa) - (pb === -1 ? 1e9 : pb);
      return (b.pushedAt ?? "").localeCompare(a.pushedAt ?? "");
    });
}

export async function getSiteContent() {
  const [settings, repoResult] = await Promise.all([getSettings(), getRepos()]);
  return {
    settings,
    projects: applyProjectOverrides(settings),
    repos: orderRepos(repoResult, settings),
    repoSource: repoResult.source,
  };
}
