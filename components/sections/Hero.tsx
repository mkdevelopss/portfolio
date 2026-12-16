import Link from "next/link";
import { ArrowRight, Download, Mail, Pin, ArrowUpRight } from "@/components/ui/Icons";
import { LahoreDesk } from "@/components/visuals/LahoreDesk";
import { BuildLine } from "@/components/visuals/BuildLine";
import { profile } from "@/data/profile";

export function Hero({ resumeHref, hasLiveSites }: { resumeHref?: string; hasLiveSites: boolean }) {
  const { github, linkedin, email } = profile.links;
  return (
    <section id="top" className="orbit" aria-label="Introduction">
      <div className="container orbit-grid">
        <div className="orbit-copy">
          {profile.availability.open && <p className="signal">Available for work</p>}
          <h1>{profile.name.split(" ")[0]}<br /><span>{profile.name.split(" ").slice(1).join(" ")}.</span></h1>
          <p className="role">AI &amp; Full-Stack Developer</p>
          <BuildLine />
          <p className="bio">Based in Lahore, I work on projects from document search to repair marketplaces. I study software engineering at UMT and worked in AI/ML at Devsinc.</p>
          <div className="orbit-actions">
            <a href="#projects">View projects <ArrowRight /></a>
            {resumeHref && <a href={resumeHref} download><Download /> Download CV</a>}
          </div>
          <div className="social">
            {github && <a href={github} aria-label="GitHub"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.14c-3.2.7-3.87-1.35-3.87-1.35-.53-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.35.96.1-.75.41-1.26.74-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0C17.1 5.11 18.07 5.42 18.07 5.42c.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.69.42.36.78 1.06.78 2.13v3.16c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .7Z"/></svg></a>}
            {linkedin && <a href={linkedin} aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2Zm1 7h3v10H5Zm1.5-4.8a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9v10h3v-5.2c0-3 3.2-3.1 3.2 0V19h3v-6c0-5.2-4.6-4.9-6.2-2.7V9Z"/></svg></a>}
            {email && <a href={"mailto:"+email} aria-label="Email Muzammil"><Mail /></a>}
            <Link prefetch={false} href="/workspace">3D workspace <ArrowUpRight /></Link>
            <Link prefetch={false} href="/recruiter">Recruiter view <ArrowUpRight /></Link>
          </div>
        </div>
        <LahoreDesk resumeHref={resumeHref} />
        <div className="orbit-foot">
          <a href={hasLiveSites ? "#live" : "#projects"}><ArrowRight /> Scroll to explore</a>
          <span><Pin /> {profile.location}</span>
        </div>
      </div>
    </section>
  );
}
