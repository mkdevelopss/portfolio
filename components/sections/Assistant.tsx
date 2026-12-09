import { AskPanel } from "@/components/sections/AskPanel";

export function Assistant({ name }: { name: string }) {
  return (
    <section id="assistant" className="section section-alt" aria-labelledby="assistant-title">
      <div className="container assistant-layout">
        <div className="assistant-copy">
          <p className="eyebrow">A portfolio you can talk to</p>
          <h2 id="assistant-title">Ask about my work.</h2>
          <p>
            Explore my projects, experience and the tools I use. My assistant answers from the
            information on this site and shows its sources.
          </p>
        </div>
        <AskPanel name={name} />
      </div>
    </section>
  );
}
