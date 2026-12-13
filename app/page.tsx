import { CursorCrew } from "@/components/visuals/CursorCrew";
import { Workshop } from "@/components/experience/Workshop";
import { Footer } from "@/components/layout/Footer";
import { Header, type NavItem } from "@/components/layout/Header";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { GitHubRepos } from "@/components/sections/GitHubRepos";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { Stats } from "@/components/sections/Stats";
import { QuickLinks } from "@/components/sections/QuickLinks";
import { FilmSpotlight } from "@/components/sections/FilmSpotlight";
import { Showcase } from "@/components/sections/Showcase";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { getSiteContent } from "@/lib/content";
import { env } from "@/lib/env";
import { resolveResume } from "@/lib/resume";
import { isEmail, isHttpUrl } from "@/lib/utils";

/** Rebuilt in the background at most every 10 minutes; admin saves refresh it at once. */
export const revalidate = 600;

export default async function Home() {
  const resumeHref = resolveResume();
  const { projects, repos, repoSource } = await getSiteContent();
  const github = isHttpUrl(profile.links.github) ? profile.links.github : undefined;
  const hasJourney = experience.length > 0 || profile.education.length > 0;

  const technologies = new Set(projects.flatMap((p) => p.technologies.map((t) => t.toLowerCase())));
  const completed = projects.filter((p) => p.status === "completed").length;
  const liveProjects = projects.filter((p) => p.image && isHttpUrl(p.demoUrl));

  const items: NavItem[] = [
    ...(liveProjects.length ? [{ id: "live", label: "Live sites" }] : []),
    { id: "projects", label: "Projects" },
    { id: "lab", label: "Demos" },
    ...(github && repos.length > 0 ? [{ id: "github", label: "GitHub" }] : []),
    ...(hasJourney ? [{ id: "experience", label: "Experience" }] : []),
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "assistant", label: "Ask AI" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header name={profile.name} shortName={profile.shortName} items={items} resumeHref={resumeHref} />
      <CursorCrew />
      <main id="main" className="vp-main" tabIndex={-1}>
        <Hero resumeHref={resumeHref} hasLiveSites={liveProjects.length > 0} />
        <div className="portfolio-work">
          {liveProjects.length > 0 && <Showcase projects={liveProjects} />}
          {projects.some(p => p.slug === "distributionos") && <FilmSpotlight />}
          <Projects projects={projects} />
          <Stats
            projectCount={projects.length}
            repoCount={repoSource === "live" ? repos.length : null}
            completed={completed}
            technologies={technologies.size}
          />
          <Workshop food={projects.some(p=>p.slug==="fooddora")} market={projects.some(p=>p.slug==="marketbid")} />
          <QuickLinks />
          {github ? (
            <GitHubRepos projects={projects} repos={repos} profileUrl={github} username={env.githubUser} source={repoSource} />
          ) : null}
        </div>
        {hasJourney ? <Journey experience={experience} education={profile.education} /> : null}
        <About />
        <Skills />
        <Contact resumeHref={resumeHref} />
      </main>
      <Footer
        name={profile.name}
        descriptor="Software engineering student in Lahore, building machine learning models and the apps around them."
        items={items}
        email={isEmail(profile.links.email ?? "") ? profile.links.email : undefined}
        github={github}
        linkedin={isHttpUrl(profile.links.linkedin) ? profile.links.linkedin : undefined}
      />
    </>
  );
}
