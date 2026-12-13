import { getSettings } from "@/lib/store";
import { applyProjectOverrides } from "@/lib/content";
import { Navigation } from "@/components/layout/Navigation";
import { tours } from "@/data/tours";
import { Suspense } from "react";
import Compare from "./Compare";
import "./compare.css";
export const metadata = { title: "Compare projects", alternates: { canonical: "/compare" } };
export const revalidate = 600;
export default async function Page() {
  const choices = applyProjectOverrides(await getSettings())
    .filter((p) => tours[p.slug])
    .map(({ slug, image, summary, technologies, problem, features, solution }) => ({
      slug,
      src: image?.src,
      summary,
      technologies,
      problem,
      features,
      solution,
    }));
  return (
    <>
      <Navigation />
      <main className="container compare-page">
        <p className="eyebrow">Muzammil Khalid / Portfolio</p>
        <h1>Compare projects</h1>
        <Suspense fallback={<p>Loading comparison…</p>}>
          <Compare choices={choices} />
        </Suspense>
      </main>
    </>
  );
}
