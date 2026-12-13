import { CursorCrew } from "@/components/visuals/CursorCrew";
import { Footer } from "@/components/layout/Footer";
import { Navigation, pages } from "@/components/layout/Navigation";
import { tours } from "@/data/tours";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { GitHubRepos } from "@/components/sections/GitHubRepos";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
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
  const featured = projects
    .filter((p) => tours[p.slug])
    .sort((a, b) => {
      const priority = ["fooddora", "distributionos", "hal-pk", "marketbid"];
      const weight = (slug: string) => (priority.includes(slug) ? priority.indexOf(slug) : 10);
      return weight(a.slug) - weight(b.slug);
    });
  const items = [...pages, { id: "github", label: "GitHub" }, { id: "assistant", label: "Ask AI" }];
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <CursorCrew />
      <main id="main" className="vp-main" tabIndex={-1}>
        <Hero resumeHref={resumeHref} hasLiveSites={featured.length > 0} />
        <div className="portfolio-work">
          {featured.length > 0 && <Showcase projects={featured} />}
          {projects.some((p) => p.slug === "distributionos") && <FilmSpotlight />}
          <Stats
            projectCount={projects.length}
            repoCount={repoSource === "live" ? repos.length : null}
            completed={completed}
            technologies={technologies.size}
          />
          <div id="lab" className="container lab-invite">
            <a href="/lab">Try the interactive lab →</a>
            <a href="/services">Explore services →</a>
          </div>
          <QuickLinks />
          {github ? (
            <GitHubRepos
              projects={projects}
              repos={repos}
              profileUrl={github}
              username={env.githubUser}
              source={repoSource}
            />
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
