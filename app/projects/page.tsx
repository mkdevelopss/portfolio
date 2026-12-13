import { Navigation } from "@/components/layout/Navigation";
import { Projects } from "@/components/sections/Projects";
import { applyProjectOverrides } from "@/lib/content";
import { getSettings } from "@/lib/store";
export const revalidate = 600;
export const metadata = {
  title: "Projects",
  description:
    "Search Muzammil’s work by technology, watch product previews and open interactive case studies.",
  alternates: { canonical: "/projects" },
};
export default async function Gallery() {
  const projects = applyProjectOverrides(await getSettings());
  return (
    <>
      <Navigation />
      <main className="vp-main gallery-page">
        <Projects projects={projects} />
      </main>
    </>
  );
}
