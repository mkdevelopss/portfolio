import Calendar from "./Calendar";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Navigation } from "@/components/layout/Navigation";
import { About } from "@/components/sections/About";
import { Journey } from "@/components/sections/Journey";
import { Skills } from "@/components/sections/Skills";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
export const metadata = { title: "About", alternates: { canonical: "/about" } };
export default function AboutPage() {
  return (
    <>
      <Navigation />
      <main className="vp-main">
        <div className="container intro-line">
          <h1>{profile.name}</h1>
          <nav>
            <a href="#activity">GitHub ↓</a>
            <a href="#experience">Journey ↓</a>
            <a href="#skills">Skills ↓</a>
            <a href="/recruiter">
              Recruiter view <ArrowUpRight />
            </a>
          </nav>
        </div>
        <About />
        <Calendar/>
        <Journey experience={experience} education={profile.education} />
        <Skills />
      </main>
    </>
  );
}
