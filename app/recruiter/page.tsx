import RoleMatch from "./RoleMatch";
import Shortlist from "./Shortlist";
import Link from "next/link";
import {experience} from "@/data/experience";
import {profile} from "@/data/profile";
import {getSiteContent} from "@/lib/content";
import {resolveResume} from "@/lib/resume";
export const metadata={title:"Recruiter overview",alternates:{canonical:"/recruiter"},description:"Experience, education and selected software projects by Muzammil Khalid."};
export const revalidate=600;

export default async function Recruiter(){
 const {projects}=await getSiteContent();
 const cv=resolveResume();
 return <main className="brief">
 <nav><Link href="/">Full portfolio</Link>{cv&&<a className="btn btn-primary" href={cv}>Download CV</a>}</nav>
 <p className="eyebrow">Recruiter view · {profile.location}</p>
 <h1>{profile.name}</h1>
 <p>{profile.headline} {profile.availability.text}.</p>
 <div className="brief-links"><a href={'mailto:'+profile.links.email}>{profile.links.email}</a><a href={profile.links.github}>GitHub</a><a href={profile.links.linkedin}>LinkedIn</a></div>
 <section><h2>Experience &amp; education</h2>
 {experience.map(e=><div key={e.organization}><b>{e.role} · {e.organization}</b><small>{e.dates}</small><p>{e.description}</p></div>)}
 {profile.education.map(e=><div key={e.institution}><b>{e.degree} {e.field} · {e.institution}</b><small>{e.dates}</small></div>)}</section>
 <RoleMatch projects={projects.filter(p=>p.status!=="planned").map(({slug,title,technologies})=>({slug,title,technologies}))}/>
 <Link href="/compare?view=recruiter">Compare project stacks →</Link>
 <Shortlist projects={projects.map(({slug,title,technologies,summary})=>({slug,title,technologies,summary}))}/>
 <Link href="/os">Open interactive portfolio ↗</Link> ·
 <Link href="/#assistant">Ask about a skill or project</Link>
 </main>
}
