import "server-only";
import { env } from "@/lib/env";

export interface Repo {
  name: string;
  description: string;
  language: string | null;
  stars: number | null;
  url: string;
  homepage: string;
  pushedAt: string | null;
  topics: string[];
}

export interface RepoResult {
  repos: Repo[];
  /** "live" came from GitHub; "fallback" is the short known list used when GitHub can't be reached. */
  source: "live" | "fallback";
}

interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  homepage: string | null;
  pushed_at: string | null;
  topics?: string[];
  private: boolean;
  fork: boolean;
  archived: boolean;
}

/** Used only when GitHub cannot be reached. Names are real repos; no numbers are invented. */
const fallback: Repo[] = [
  ...[
    ["Rag-bot", "Document Q&A with source citations and a shared library.", "Python"],
    ["hal-pk", "A gadget storefront organized by everyday problems.", "HTML"],
    ["ai-pr-reviewer", "Compare pull request changes with ticket requirements.", "Python"],
    ["github-repo-analyzer", "Explore repository languages, activity and structure.", "Python"],
    ["brief-to-jira-tickets", "Turn client briefs into development tickets and open questions.", "Python"],
    ["pr-review-demo", "Example pull request and validator tests for review.", "Python"],
    ["portfolio", "This website, including project demos and the assistant.", "TypeScript"],
  ].map(([name,description,language]) => ({
    name,description,language,stars:null,url:"https://github.com/mkdevelopss/"+name,
    homepage:"",pushedAt:null,topics:[],
  })),
  {
    name: "groq-chatbot",
    description: "Full-stack chatbot on the Groq API with FastAPI, SQLite and JavaScript.",
    language: "Python",
    stars: null,
    url: "https://github.com/mkdevelopss/groq-chatbot",
    homepage: "https://groq-chatbot-dhcy.onrender.com",
    pushedAt: null,
    topics: [],
  },
  {
    name: "gan-vs-dcgan",
    description: "GAN and DCGAN cat-face generators trained from scratch on AFHQ cats.",
    language: "Jupyter Notebook",
    stars: null,
    url: "https://github.com/mkdevelopss/gan-vs-dcgan",
    homepage: "",
    pushedAt: null,
    topics: [],
  },
  {
    name: "cats-vs-dogs-classifier-cnn-ood",
    description: "Cats vs dogs CNN classifier with MobileNetV2 transfer learning and out-of-distribution detection.",
    language: "Python",
    stars: null,
    url: "https://github.com/mkdevelopss/cats-vs-dogs-classifier-cnn-ood",
    homepage: "",
    pushedAt: null,
    topics: [],
  },
  {
    name: "Car-Insurance-Claim-Prediction-Model",
    description: "End-to-end classification pipeline predicting car insurance claims on imbalanced data.",
    language: "Python",
    stars: null,
    url: "https://github.com/mkdevelopss/Car-Insurance-Claim-Prediction-Model",
    homepage: "",
    pushedAt: null,
    topics: [],
  },
];

export async function getRepos(): Promise<RepoResult> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "mkdevelopss-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (env.githubToken) headers.Authorization = `Bearer ${env.githubToken}`;

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(env.githubUser)}/repos?per_page=100&sort=pushed`,
      { headers, next: { revalidate: 3600, tags: ["github"] }, signal: AbortSignal.timeout(1800) },
    );
    if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
    const data = (await response.json()) as GitHubRepo[];
    const repos = data
      .filter((repo) => repo.private === false && !repo.fork && !repo.archived && repo.name !== env.githubUser)
      .map((repo) => ({
        name: repo.name,
        description: repo.description ?? "",
        language: repo.language,
        stars: repo.stargazers_count,
        url: repo.html_url,
        homepage: repo.homepage ?? "",
        pushedAt: repo.pushed_at,
        topics: repo.topics ?? [],
      }));
    return { repos, source: "live" };
  } catch (error) {
    console.error("Could not load GitHub repos, using fallback list", error);
    return { repos: fallback, source: "fallback" };
  }
}

/** Turns "gan-vs-dcgan" into "Gan vs dcgan" for display. */
export function prettyRepoName(name: string): string {
  const spaced = name.replace(/[-_]+/g, " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
