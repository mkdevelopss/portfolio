import type { CSSProperties } from "react";
import { ArrowUpRight, Repo, Star } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Repo as RepoData } from "@/lib/github";
import { isHttpUrl } from "@/lib/utils";

interface GitHubReposProps {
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

export function GitHubRepos({ repos, profileUrl, username, source }: GitHubReposProps) {
  if (repos.length === 0) return null;
  const shown = repos.slice(0, 9);

  return (
    <section id="github" className="section section-alt" aria-labelledby="github-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">Code &amp; experiments</p>
            <h2 id="github-title">On GitHub</h2>
            <p>
              {source === "live"
                ? "Public repositories, pulled straight from GitHub and refreshed every hour."
                : "A selection of my public repositories. Visit my GitHub profile for the latest projects."}
            </p>
          </div>
          <div className="gh-head-meta">
            <span className="live-pill" data-live={source === "live"}>
              {source === "live" ? "Live from GitHub" : "Selected repositories"}
            </span>
            <a className="btn btn-secondary" href={profileUrl} target="_blank" rel="noopener noreferrer">
              @{username} <ArrowUpRight />
              <span className="sr-only"> on GitHub (opens in a new tab)</span>
            </a>
          </div>
        </div>
        <Reveal>
          <ul className="repo-grid">
            {shown.map((repo) => (
              <li key={repo.name} className="repo spot">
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
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
