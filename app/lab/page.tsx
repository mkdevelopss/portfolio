import { ArrowUpRight } from "@/components/ui/Icons";
import { Navigation } from "@/components/layout/Navigation";
import { Lab } from "@/components/projects/Playground";
import { applyProjectOverrides } from "@/lib/content";
import { getSettings } from "@/lib/store";
import { tours } from "@/data/tours";
export const metadata = { title: "Interactive lab", alternates: { canonical: "/lab" } };
export const revalidate = 600;
export default async function LabPage() {
  const projects = applyProjectOverrides(await getSettings());
  const slugs = Object.keys(tours).filter((slug) => projects.some((p) => p.slug === slug));
  return (
    <>
      <Navigation />
      <main className="container studio-page">
        <div className="intro-line">
          <div>
            <p className="eyebrow">Interactive lab</p>
            <h1>Try my work.</h1>
          </div>
          <a href="/os">
            Open 3D library <ArrowUpRight />
          </a>
        </div>
        <p>
          Explore a product decision in your browser. These demos use sample records and scripted
          responses. Nothing is submitted.
        </p>
        <Lab slugs={slugs} />
      </main>
    </>
  );
}
