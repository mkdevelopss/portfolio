import Link from "next/link";
import { getSiteContent } from "@/lib/content";
import { tours } from "@/data/tours";
import Player from "./Player";
import "./cinema.css";

export const metadata = {
  title: "Project films",
  description: "Watch FoodDora at Table 7 and short demos of Muzammil Khalid’s projects.",
  alternates: { canonical: "/cinema" },
};
export const revalidate = 600;

export default async function Cinema() {
  const { projects } = await getSiteContent();
  const films = Object.entries(tours)
    .filter(([slug]) => projects.some(project => project.slug === slug))
    .map(([slug, { id, name, prompt }]) => ({ slug, id, name, prompt }));

  return (
    <main className="cinema">
      <nav><Link href="/#films">← Portfolio</Link><b>Project films</b><Link href="/os">3D library →</Link></nav>
      {films.length > 0 && <Player films={films} />}
    </main>
  );
}
