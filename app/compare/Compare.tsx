"use client";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { architecture } from "@/data/architecture";
import { tours, film } from "@/data/tours";
import type { Project } from "@/data/types";
type Item = Pick<Project, "technologies" | "problem" | "features" | "solution" | "summary" | "slug"> & {
  src?: string;
};
export default function Compare({ choices }: { choices: Item[] }) {
  const params = useSearchParams();
  const [copied, mark] = useState("");
  if (choices.length < 2) return <Link href="/projects">Explore the project gallery</Link>;
  const client = params.get("view") === "client";
  const first = choices.find((p) => p.slug === (params.get("a") || "fooddora")) ?? choices[0];
  const second =
    choices.find((p) => p.slug === (params.get("b") || "distributionos") && p !== first) ??
    choices.find((p) => p !== first)!;
  const pair = [first, second];
  const shared = first.technologies.filter((t) => second.technologies.includes(t));
  function change(a = first.slug, b = second.slug, view = client ? "client" : "recruiter") {
    window.history.replaceState(null, "", "/compare?" + new URLSearchParams({ a, b, view }));
    mark("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      mark("Link copied");
    } catch {
      mark("Use your browser’s share menu");
    }
  }
  return (
    <>
      <div className="pair-tools">
        <button aria-pressed={!client} onClick={() => change(undefined, undefined, "recruiter")}>
          Recruiter
        </button>
        <button aria-pressed={client} onClick={() => change(undefined, undefined, "client")}>
          Client
        </button>
        <button onClick={copy}>{copied || "Copy link"}</button>
      </div>
      <p aria-live="polite">
        {client
          ? "Compare the workflows, then try a demo or plan a pilot."
          : shared.length
            ? "Shared stack · " + shared.join(" · ")
            : "These two projects use different stacks."}
      </p>
      <div className="pair">
        {pair.map((p, i) => {
          const t = tours[p.slug];
          return (
            <article key={i}>
              <label>
                Project 0{i + 1}
                <select
                  value={p.slug}
                  onChange={(e) =>
                    i ? change(first.slug, e.target.value) : change(e.target.value, second.slug)
                  }
                >
                  {choices.map((c) => (
                    <option value={c.slug} disabled={c === pair[1 - i]} key={c.slug}>
                      {tours[c.slug].name}
                    </option>
                  ))}
                </select>
              </label>
              <div key={p.slug + client} className="comparison">
                {p.src && (
                  <Image alt={t.name + " interface"} src={p.src} unoptimized width={720} height={450} />
                )}
                <h2>{t.name}</h2>
                <p>{client ? (p.problem ?? p.summary) : p.summary}</p>
                <h3>{client ? "What you can do" : "Technical stack"}</h3>
                <div className="pair-tech">
                  {(client ? p.features : p.technologies).map((word) => (
                    <span key={word} data-shared={!client && shared.includes(word)}>
                      {word}
                    </span>
                  ))}
                </div>
                <h3>{client ? "Sample workflow" : "Architecture"}</h3>
                <div>
                {client ? (
                  <p>{t.prompt}</p>
                ) : (
                  architecture[t.id].map(([name, text]) => (
                    <p key={name}>
                      <b>{name}</b> · {text}
                    </p>
                  ))
                )}
                </div><div>
                <Link
                  href={"/projects/" + p.slug + (client ? "#playground" : "#architecture")}
                  prefetch={false}
                >
                  {client ? "Try demo" : "Case study"} →
                </Link>
                <Link href={film(t.id).href} prefetch={false}>
                  Film · {film(t.id).duration}
                </Link></div>
              </div>
            </article>
          );
        })}
      </div>
      <Link className="btn btn-primary" href={client ? "/pilot" : "/recruiter"}>
        {client ? "Plan a pilot" : "Match a job description"} →
      </Link>
    </>
  );
}
