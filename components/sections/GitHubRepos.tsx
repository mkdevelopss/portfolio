import Image from "next/image";
import type { Project } from "@/data/types";
import type { CSSProperties } from "react";
import { ArrowUpRight, Repo, Star } from "@/components/ui/Icons";
import { PreviewRow } from "@/components/projects/PreviewRow";
import type { Repo as RepoData } from "@/lib/github";
import { isHttpUrl } from "@/lib/utils";

interface GitHubReposProps {
  projects: Project[];
  repos: RepoData[];
  profileUrl: string;
  username: string;
  source: "live" | "fallback";
}

/** Common GitHub language colors, so each card shows the language at a glance. */
const languageColors: Record<string, string> = {
  Python: "#3572A5",
  "Jupyter Notebook": "#DA5B0B",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#663399",
  C: "#8a8f98",
  "C++": "#f34b7d",
  Java: "#b07219",
  Dart: "#00B4AB",
};

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function GitHubRepos({ projects, repos, profileUrl, username, source }: GitHubReposProps) {
  if (repos.length === 0) return null;
  const recent=source==="live"?repos.filter(r=>r.pushedAt && Number.isFinite(Date.parse(r.pushedAt)))
    .sort((a,b)=>Date.parse(b.pushedAt!)-Date.parse(a.pushedAt!)).slice(0,4):[];
  const covers = new Map(projects.flatMap(p =>
    p.repoUrl && p.image ? [[p.repoUrl.toLowerCase(), p.image] as const] : []
  ));
  covers.set("https://github.com/mkdevelopss/hal-pk", {
    src: "/images/hal-pk.webp", width: 1280, height: 800, alt: "Hal.pk storefront built from the repository"
  });
  covers.set("https://github.com/mkdevelopss/pr-review-demo", {
    src: "/images/pr-demo.webp", width: 1280, height: 800, alt: "Source excerpt from test_validators.py"
  });

  return (
    <section id="github" className="section section-alt" aria-labelledby="github-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Code &amp; experiments</p>
            <h2 id="github-title">On GitHub</h2>
          </div>
          <div className="gh-head-meta">
            <a className="compare-action" href="/about#activity">Activity →</a>
            <span className="live-pill" data-live={source === "live"}>
              {source === "live" ? "Live from GitHub" : "Selected repositories"}
            </span>
            <a className="btn btn-secondary" href={profileUrl} target="_blank" rel="noopener noreferrer">
              @{username} <ArrowUpRight />
              <span className="sr-only"> on GitHub (opens in a new tab)</span>
            </a>
          </div>
        </div>
        {!!recent.length && <details className="repo-activity">
          <summary>Latest public pushes · {recent[0].name}</summary>
          <ol>{recent.map(r=><li key={r.name}><time dateTime={r.pushedAt!}>{r.pushedAt!.slice(0,10)}</time><a href={r.url}>{r.name} ↗</a></li>)}</ol>
        </details>}
        <PreviewRow name="repositories" count={repos.length}>
            {repos.map((repo) => {
              const cover = covers.get(repo.url.toLowerCase());
              return (
              <li key={repo.name} className="repo">
                {cover && (
                  <a href={repo.url} className="repo-shot" target="_blank" rel="noopener noreferrer" aria-label={`Open ${repo.name} on GitHub`}>
                    <Image {...cover} alt={cover.alt} unoptimized />
                  </a>
                )}
                <div className="repo-top">
                  <Repo />
                  <h3>
                    <a href={repo.url} target="_blank" rel="noopener noreferrer">
                      {repo.name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                </div>
                <p>{repo.description || "No description on GitHub yet."}</p>
                <ul className="repo-meta">
                  {repo.language ? (
                    <li>
                      <span
                        className="lang-dot"
                        style={{ "--lang": languageColors[repo.language] } as CSSProperties}
                        aria-hidden="true"
                      />
                      {repo.language}
                    </li>
                  ) : null}
                  {repo.stars !== null ? (
                    <li style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <span style={{ width: 14, height: 14, display: "inline-flex" }}>
                        <Star />
                      </span>
                      {repo.stars}
                      <span className="sr-only"> stars</span>
                    </li>
                  ) : null}
                  {repo.pushedAt ? <li>Updated {monthYear.format(new Date(repo.pushedAt))}</li> : null}
                </ul>
                <div className="repo-links">
                  <a className="text-link" href={repo.url} target="_blank" rel="noopener noreferrer">
                    Code <ArrowUpRight />
                    <span className="sr-only"> for {repo.name} (opens in a new tab)</span>
                  </a>
                  {isHttpUrl(repo.homepage) ? (
                    <a className="text-link" href={repo.homepage} target="_blank" rel="noopener noreferrer">
                      Live <ArrowUpRight />
                      <span className="sr-only"> site for {repo.name} (opens in a new tab)</span>
                    </a>
                  ) : null}
                </div>
              </li>
            );})}
        </PreviewRow>
      </div>
    </section>
  );
}
