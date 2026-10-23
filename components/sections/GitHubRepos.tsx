import { ExternalLink } from "@/components/ui/ExternalLink";
import { Reveal } from "@/components/ui/Reveal";
import { prettyRepoName, type Repo } from "@/lib/github";
import { isHttpUrl } from "@/lib/utils";

interface GitHubReposProps {
  repos: Repo[];
  profileUrl: string;
  username: string;
  source: "live" | "fallback";
}

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export function GitHubRepos({ repos, profileUrl, username, source }: GitHubReposProps) {
  if (repos.length === 0) return null;
  const shown = repos.slice(0, 9);

  return (
    <section id="github" className="section" aria-labelledby="github-title">
      <div className="container">
        <div className="section-head">
          <h2 id="github-title">On GitHub</h2>
          <ExternalLink href={profileUrl}>All repositories at @{username}</ExternalLink>
        </div>
        <p className="section-lede">
          {source === "live"
            ? "Public repositories, loaded from GitHub and refreshed every hour."
            : "A few public repositories. The full list loads from GitHub on the live site."}
        </p>
        <Reveal>
          <ul className="repo-grid">
            {shown.map((repo) => (
              <li key={repo.name} className="repo">
                <div className="repo-top">
                  <h3>
                    <a href={repo.url} target="_blank" rel="noopener noreferrer">
                      {prettyRepoName(repo.name)}
                      <span className="sr-only"> repository (opens in a new tab)</span>
                    </a>
                  </h3>
                  <span className="repo-slug">{repo.name}</span>
                </div>
                <p>{repo.description || "No description on GitHub yet."}</p>
                <dl className="repo-meta">
                  {repo.language ? (
                    <div>
                      <dt>Language</dt>
                      <dd>{repo.language}</dd>
                    </div>
                  ) : null}
                  {repo.stars !== null ? (
                    <div>
                      <dt>Stars</dt>
                      <dd>{repo.stars}</dd>
                    </div>
                  ) : null}
                  {repo.pushedAt ? (
                    <div>
                      <dt>Updated</dt>
                      <dd>{monthYear.format(new Date(repo.pushedAt))}</dd>
                    </div>
                  ) : null}
                </dl>
                <div className="row-actions repo-links">
                  <ExternalLink href={repo.url}>Code</ExternalLink>
                  {isHttpUrl(repo.homepage) ? <ExternalLink href={repo.homepage}>Live</ExternalLink> : null}
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
