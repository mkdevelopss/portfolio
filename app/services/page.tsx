import { ArrowUpRight } from "@/components/ui/Icons";
import { Navigation } from "@/components/layout/Navigation";
import { applyProjectOverrides } from "@/lib/content";
import { getSettings } from "@/lib/store";
import { tours } from "@/data/tours";
export const metadata = { title: "Services", alternates: { canonical: "/services" } };
export const revalidate = 600;
const offers = [
  [
    "fooddora",
    "Restaurant ordering",
    "Connect a QR menu to table orders, kitchen tickets and shift reports. Start with one menu and one service period.",
  ],
  [
    "distributionos",
    "Field sales & inventory",
    "Bring stock, dispatch and collections together. Test the workflow on one route and compare receipts against your ledger.",
  ],
  [
    "support-rag-chatbot",
    "Document search",
    "Build a question answering tool that shows where its answers came from. Start with a small document set and questions your team asks often.",
  ],
  [
    "marketbid",
    "Web apps & marketplaces",
    "Turn a buying decision into a working product. Prototype a request, compare offers and test the handoff on mobile.",
  ],
];
export default async function Services() {
  const projects = applyProjectOverrides(await getSettings());
  return (
    <>
      <Navigation />
      <main className="container studio-page">
        <div className="intro-line">
          <div>
            <p className="eyebrow">Work with me</p>
            <h1>Services</h1>
          </div>
          <a href="/contact">
            Discuss a project <ArrowUpRight />
          </a>
        </div>
        <a className="compare-action" href="/compare?view=client">Compare product workflows →</a>
        <div className="offers">
          {offers.map(([slug, title, copy], i) => {
            const project = projects.find((p) => p.slug === slug);
            if (!project) return null;
            const t = tours[slug];
            return (
              <article key={slug}>
                <div>
                  <small>
                    0{i + 1} / {t.name}
                  </small>
                  <h2>{title}</h2>
                  <p>{copy}</p>
                  <nav>
                    <a href={"/projects/" + slug}>View case study</a>
                    <a href={slug === "marketbid" ? "/contact" : "/pilot?product=" + t.id}>
                      {slug === "marketbid" ? "Get in touch" : "Plan a pilot"} →
                    </a>
                  </nav>
                </div>
                <a
                  className="service-shot"
                  href={"/projects/" + slug}
                  aria-label={"Open " + t.name}
                  style={{ backgroundImage: "url(" + project.image?.src + ")" }}
                />
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}
