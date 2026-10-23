import { Footer } from "@/components/layout/Footer";
import { Header, type NavItem } from "@/components/layout/Header";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { GitHubRepos } from "@/components/sections/GitHubRepos";
import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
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

  const items: NavItem[] = [
    { id: "projects", label: "Projects" },
    ...(repos.length > 0 ? [{ id: "github", label: "GitHub" }] : []),
    ...(experience.length > 0 ? [{ id: "experience", label: "Experience" }] : []),
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header name={profile.name} shortName={profile.shortName} items={items} resumeHref={resumeHref} />
      <main id="main">
        <Hero resumeHref={resumeHref} />
        <Projects projects={projects} />
        {github ? (
          <GitHubRepos repos={repos} profileUrl={github} username={env.githubUser} source={repoSource} />
        ) : null}
        {experience.length > 0 ? <Experience entries={experience} /> : null}
        <About />
        <Skills />
        <Contact resumeHref={resumeHref} />
      </main>
      <Footer
        name={profile.name}
        descriptor="AI/ML intern and software engineering student in Lahore."
        items={items}
        email={isEmail(profile.links.email ?? "") ? profile.links.email : undefined}
        github={github}
        linkedin={isHttpUrl(profile.links.linkedin) ? profile.links.linkedin : undefined}
      />
    </>
  );
}
