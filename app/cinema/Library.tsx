import Link from "next/link";
import { notFound } from "next/navigation";
import { getSiteContent } from "@/lib/content";
import { film, tours } from "@/data/tours";
import { chapters } from "@/data/chapters";
import Player from "./Player";
import "./cinema.css";

export default async function Library({ id }: { id?: string }) {
  const { projects } = await getSiteContent();
  const films = Object.entries(tours)
    .filter(([slug]) => projects.some(project => project.slug === slug))
    .map(([slug, { id, name, prompt }]) => ({ slug, id, name, prompt, ...film(id) }))
    .sort((a,b) => b.duration.localeCompare(a.duration));
  const current = id ? films.find(f => f.id === id) : films.find(f => f.id === "fooddora") ?? films[0];
  if (!current) notFound();

  return (
    <main className="cinema">
      <nav>
        <Link prefetch={false} href="/#films">← Portfolio</Link>
        <b>Project films</b>
        <Link prefetch={false} href="/os">3D library →</Link>
      </nav>
      <Player key={current.id} current={current} chapters={chapters[current.id]}
        films={films.map(({ href, name, duration }) => ({ href, name, duration }))} />
      <section className="cinema-list" aria-labelledby="more-films">
        <h2 id="more-films">More films</h2>
        <div>
          {films.filter(f => f.id !== current.id).map((f,i) =>
            <Link key={f.id} href={f.href} prefetch={false}>
              <span>{String(i+1).padStart(2,"0")}</span>{f.name}<time>{f.duration}</time>
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
