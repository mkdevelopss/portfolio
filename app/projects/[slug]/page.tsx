import {architecture} from "@/data/architecture";
import {CasePreview} from "@/components/projects/Reel";
import {palette} from "@/components/projects/looks";
import {Playground} from "@/components/projects/Playground";
import {Navigation} from "@/components/layout/Navigation";
import {Flow} from "@/components/experience/Flow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ProjectCover } from "@/components/visuals/ProjectCover";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Playback, ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { projects as baseProjects, categoryLabels } from "@/data/projects";
import type { Project } from "@/data/types";
import { profile } from "@/data/profile";
import { applyProjectOverrides } from "@/lib/content";
import { getSettings } from "@/lib/store";
import { isHttpUrl, getSiteUrl } from "@/lib/utils";
import {film, tours} from "@/data/tours";
import "./case-study.css";

export const revalidate = 600;

export function generateStaticParams() {
  return baseProjects.map((project) => ({ slug: project.slug }));
}

async function getProjects() {
  return applyProjectOverrides(await getSettings());
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((item) => item.slug === slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  const title = project.title + " — Case study";
  const description = project.summary.slice(0, 220);
  const path = "/projects/" + project.slug;
  const image = project.image
    ? [{ url: project.image.src, width: project.image.width, height: project.image.height, alt: project.image.alt }]
    : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", title: title + " | " + profile.name, description, url: path, images: image },
    twitter: { card: "summary_large_image", title, description, images: project.image ? [project.image.src] : undefined },
    keywords: [project.title, ...project.technologies, "Muzammil Khalid", "software engineering"],
  };
}

function ListSection({ id, heading, items }: { id: string; heading: string; items?: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section id={id} className="cs-section">
      <h2>{heading}</h2>
      <ul className="cs-bullet-list">
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </section>
  );
}

function TextSection({ id, heading, children }: { id: string; heading: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <section id={id} className="cs-section">
      <h2>{heading}</h2>
      <div className="cs-prose">{children}</div>
    </section>
  );
}

function ExternalAction({ href, children, primary = false }: { href?: string; children: ReactNode; primary?: boolean }) {
  if (!isHttpUrl(href)) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={primary ? "cs-action cs-action-primary" : "cs-action cs-action-outline"}>
      {children}<ArrowUpRight /><span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function ProjectJsonLd({ project }: { project: Project }) {
  const siteUrl = getSiteUrl() || "https://muzammil-khalid.vercel.app";
  const data = {
    "@context": "https://schema.org",
    "@type": project.repoUrl ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    description: project.summary,
    url: siteUrl + "/projects/" + project.slug,
    creator: { "@type": "Person", name: profile.name, url: siteUrl },
    keywords: project.technologies.join(", "),
    ...(isHttpUrl(project.repoUrl) ? { codeRepository: project.repoUrl } : {}),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = await getProjects();
  const project = all.find((item) => item.slug === slug);
  if (!project) notFound();

  const sequence=tours[slug]?all.filter(p=>tours[p.slug]):all;
  const index = sequence.findIndex((item) => item.slug === slug);
  const previous = sequence[(index - 1 + sequence.length) % sequence.length];
  const next = sequence[(index + 1) % sequence.length];
  const tour=tours[slug];
  const sections = [
    tour && ["playground","Try the demo"],
    tour && ["flow","How it works"],
    tour && ["architecture","Architecture"],
    tour && ["walkthrough","Product walkthrough"],
    project.problem && ["challenge", "The challenge"],
    project.motivation && ["motivation", "Why this matters"],
    project.audience && ["audience", "Who it is for"],
    project.solution && ["approach", "My approach"],
    project.features.length > 0 && ["features", "What I built"],
    project.contribution && ["contribution", "My contribution"],
    project.decisions?.length && ["decisions", "Engineering decisions"],
    project.challenges?.length && ["tradeoffs", "Challenges"],
    project.results?.length && ["results", "Results"],
    project.learned?.length && ["learnings", "Takeaways"],
  ].filter(Boolean) as [string, string][];

  return (
    <><Navigation/><main className={"cs-page"+(tour?" feature-case":"")} id="top" style={palette(tour?.id)}>
      <ProjectJsonLd project={project} />
      <a className="skip-link" href="#case-content">Skip to case study</a>
      <div className="cs-hero">
        <div className="container">
          <nav className="cs-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/projects">Projects</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{project.title}</span>
          </nav>
          <div className="cs-hero-grid">
            <div className="cs-hero-copy">
              <p className="cs-kicker">THE WORK / {categoryLabels[project.category].toUpperCase()}</p>
              <div className="cs-status-line"><StatusBadge status={project.status} />{project.context ? <span>{project.context}</span> : null}</div>
              <h1>{project.title}</h1>
              <p className="cs-lede">{project.summary}</p>
              <div className="cs-actions">
                {tour&&<Link prefetch={false} className="cs-action cs-action-outline" href={"/compare?a="+slug}>Compare</Link>}
                {tour && <><a className="cs-action cs-action-primary" href="#playground">Try the demo ↓</a>
                 <Link className="cs-action cs-action-outline" prefetch={false} href={film(tour.id).href}><Playback/> Film · {film(tour.id).duration}</Link></>}
                <ExternalAction href={project.demoUrl}>Explore live demo</ExternalAction>
                <ExternalAction href={project.repoUrl}>View source code</ExternalAction>

              </div>
            </div>
            {tour?<CasePreview key={slug} project={project}/>:<div className="cs-art">
              <div className="cs-art-window">
                <div className="cs-art-toolbar"><span className="cs-dots" aria-hidden="true"><i/><i/><i/></span><span>PROJECT PREVIEW</span><span>{project.image ? (["cats-vs-dogs","insurance-claim-prediction"].includes(slug) ? "NOTEBOOK OUTPUT" : "SCREENSHOT") : "CONCEPT ILLUSTRATION"}</span></div>
                {project.image ? (
                  <a href={project.image.src} target="_blank" rel="noopener noreferrer" aria-label="Open full-size preview in a new tab" style={{display:"block",cursor:"zoom-in"}}>
                    <ProjectCover project={project} idPrefix="case-study" priority />
                  </a>
                ) : <ProjectCover project={project} idPrefix="case-study" priority />}
              </div>
            </div>}
          </div>
        </div>
      </div>

      <div className="container cs-content" id="case-content">
        <aside className="cs-aside">
          <div className="cs-aside-panel">
            <h2>At a glance</h2>
            <dl>
              <div><dt>Project</dt><dd>{project.title}</dd></div>
              <div><dt>Category</dt><dd>{categoryLabels[project.category]}</dd></div>
              <div><dt>Status</dt><dd><StatusBadge status={project.status} /></dd></div>
              <div><dt>My role</dt><dd>{project.contribution || "See the project description"}</dd></div>
            </dl>
            <h3>Technology stack</h3>
            <ul className="cs-tags">{project.technologies.map((tech) => <li key={tech}>{tech}</li>)}</ul>
            {sections.length > 0 ? (
              <nav className="cs-toc" aria-label="On this page">
                <h3>On this page</h3>
                {sections.map(([id, title]) => <a key={id} href={"#" + id}>{title}</a>)}
              </nav>
            ) : null}
          </div>
        </aside>
        <article className="cs-article">
          <p className="cs-article-eyebrow">INSIDE THE PROJECT</p>
          {tour&&<section id="playground" className="cs-section"><h2>Try {tour.name}</h2><Playground key={tour.id} id={tour.id}/></section>}
          {tour && <Flow key={tour.id} id={tour.id}/>}
          {tour&&<section className="cs-section" id="architecture"><h2>Architecture</h2>
            <ol className="stack-path">{architecture[tour.id].map(([layer,note])=><li key={layer}><b>{layer}</b><span>{note}</span></li>)}</ol>
          </section>}
          {tour && <section className="cs-section" id="walkthrough">
            <h2>Product walkthrough</h2>
            <div className="tour-split">
             <video playsInline controls preload="none" poster={film(tour.id).path+".jpg"} src={film(tour.id).path+".mp4"} aria-label={tour.name+" walkthrough"}/>
             <div><p>{tour.prompt}</p>
              <ol aria-label="System flow">{tour.steps.map((step,i)=><li key={step}><span>0{i+1}</span>{step}</li>)}</ol>
              <small>{film(tour.id).note}</small>
              <p><Link prefetch={false} href={film(tour.id).href}>Watch by chapter · {film(tour.id).duration} →</Link></p>
             </div>
            </div>
           </section>}
          <TextSection id="challenge" heading="The challenge">{project.problem && <p>{project.problem}</p>}</TextSection>
          <TextSection id="motivation" heading="Why this matters">{project.motivation && <p>{project.motivation}</p>}</TextSection>
          <TextSection id="audience" heading="Who it is for">{project.audience && <p>{project.audience}</p>}</TextSection>
          <TextSection id="approach" heading="My approach">{project.solution && <p>{project.solution}</p>}</TextSection>
          <ListSection id="features" heading="What I built" items={project.features} />
          <TextSection id="contribution" heading="My contribution">{project.contribution && <p>{project.contribution}</p>}</TextSection>
          <ListSection id="decisions" heading="Engineering decisions" items={project.decisions} />
          <ListSection id="tradeoffs" heading="Challenges & trade-offs" items={project.challenges} />
          <ListSection id="results" heading="Results & findings" items={project.results} />
          <ListSection id="learnings" heading="What I learned" items={project.learned} />
          {project.status === "in-progress" ? <p className="cs-disclaimer">This project is in progress; details and results may evolve as the work continues.</p> : null}
          {project.status === "planned" ? <p className="cs-disclaimer">This project is planned and has not yet been delivered.</p> : null}
          <div className="cs-end-note">
            <span>WANT TO WORK TOGETHER?</span>
            <h2>Have a project in mind?</h2>
            <p>Interested in how this was built or in working on a similar problem?</p>
            <Link className="cs-action cs-action-primary" href="/contact">Get in touch <ArrowRight /></Link>
          </div>
        </article>
      </div>
      {sequence.length > 1 ? (
        <nav className="container cs-next-projects" aria-label="More projects">
          <Link prefetch={false} href={"/projects/" + previous.slug}><span>← PREVIOUS PROJECT</span><strong>{previous.title}</strong></Link>
          <Link prefetch={false} href={"/projects/" + next.slug}><span>NEXT PROJECT →</span><strong>{next.title}</strong></Link>
        </nav>
      ) : null}
      <footer className="cs-footer"><div className="container"><span>© {new Date().getFullYear()} {profile.name}</span><Link href="/">Back to portfolio <ArrowRight /></Link></div></footer>
    </main></>
  );
}
