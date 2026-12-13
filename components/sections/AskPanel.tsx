"use client";

import {Voice} from "./Voice";
import { tours } from "@/data/tours";
import { useEffect, useRef, useState, type FormEvent } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  links?: {label:string;href:string}[];
}

const guides = [
  { label: "Projects", prompt: "Find a project by technology or explore a live demo.",
    questions: ["Watch the FoodDora trailer", "How does Inkwell work?", "Which websites are live?", "Which projects use LLMs?", "Show AI projects", "Show projects using FastAPI"] },
  { label: "Hiring", prompt: "Check experience, education, availability or download the CV.",
    questions: ["Recommend projects for an ML role", "Recommend frontend work", "What did he do at Devsinc?", "What is his education?", "Show me his CV", "Is he available?"] },
  { label: "Freelance", prompt: "Explore similar work and put together a project request.",
    questions: ["How much for a website?", "Help me prepare a project brief", "Show Jazan Contractor", "How can I contact him?"] },
];

/**
 * Hero signature feature: visitors ask about Muzammil and get answers built
 * only from this site's content (retrieval first, then the Groq model).
 */
export function AskPanel({ name, close, reset, project }: { name: string; close: () => void; reset: () => void; project?: string }) {
  const [mode, setMode] = useState(0);
  const guide = guides[mode];
  const [threads, setThreads] = useState<Message[][]>(() => guides.map(() => []));
  const messages = threads[mode];
  const setMessages = (next: Message[]) => setThreads(current =>
    current.map((thread, i) => i === mode ? next : thread)
  );
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const first = name.split(" ")[0];

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, pending]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || pending) return;
    setError("");
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setPending(true);
    try {
      if(navigator.doNotTrack!=="1" && !("globalPrivacyControl" in navigator && navigator.globalPrivacyControl))navigator.sendBeacon?.("/api/pulse?event=assistant");
      const response = await fetch("/api/chat", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project,
          guide: guide.label,
          messages: next.slice(-8).map(({ role, content }) => ({ role, content: content.slice(0, 1000) })),
        }),
      });
      const data = (await response.json()) as {
        reply?: string;
        sources?: string[];
        links?: Message["links"];
        error?: string;
      };
      if (!response.ok || !data.reply) throw new Error(data.error || "No reply");
      setMessages([
        ...next,
        { role: "assistant", content: data.reply, sources: data.sources, links:data.links },
      ]);
    } catch (e) {
      setError(e instanceof Error && e.message !== "No reply" ? e.message : "The assistant didn't answer. Please try again.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(input);
  }

  return (
    <section className="ask" aria-labelledby="ask-title">
      <div className="ask-head">
        <span className="agent-face" aria-hidden="true"><i/><i/></span>
        <h2 id="ask-title">Ask {first}’s assistant</h2>
        <button type="button" disabled={pending} onClick={reset}>New chat</button>
        <button type="button" aria-label="Close assistant" onClick={close}>×</button>
      </div>

      <div ref={logRef} className="ask-log" aria-live="polite" aria-busy={pending}>
        <div>
          <div className="ask-intro">
            <span className="ask-avatar" aria-hidden="true">
              AI
            </span>
            <p>
              {project&&mode===0&&tours[project]?`Exploring ${tours[project].name}? Ask how it works or which technologies power it.`:guide.prompt}
            </p>
          </div>
          <div className="guide-tabs" role="group" aria-label="Assistant mode">
            {guides.map((item,i)=><button key={item.label} aria-pressed={mode===i} disabled={pending}
              onClick={()=>{setMode(i); setError("");}}>{item.label}</button>)}
          </div>
          {messages.length === 0 ? (
            <ul className="ask-suggestions" aria-label="Suggested questions">
              {(project && mode===0 ? ["Explain this project", ...guide.questions] : guide.questions).map((s) => (
                <li key={s}>
                  <button type="button" className="chip" onClick={() => void ask(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {messages.map((m, i) => (
          <div key={i} className="ask-msg" data-role={m.role}>
            {m.role === "assistant" ? (
              <span className="ask-avatar" aria-hidden="true">
                AI
              </span>
            ) : null}
            <div className="ask-bubble">
              <span className="sr-only">{m.role === "user" ? "You said:" : "Assistant said:"}</span>
              <p>{m.content}</p>
              {m.links?.length ? <div className="guide-links">{m.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div> : m.sources && m.sources.length > 0 ? (
                <span className="ask-sources">Based on: {m.sources.slice(0, 3).join(" · ")}</span>
              ) : null}
            </div>
          </div>
        ))}
        {pending ? (
          <div className="ask-msg" data-role="assistant">
            <span className="ask-avatar" aria-hidden="true">
              AI
            </span>
            <span className="typing" role="status" aria-label="The assistant is typing">
              <span />
              <span />
              <span />
            </span>
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="ask-error" role="alert">
          {error}
        </p>
      ) : null}

      {!pending&&<Voice key={mode} draft={input} write={setInput} answer={messages.at(-1)?.role==="assistant"?messages.at(-1)?.content:undefined}/>}
      <form className="ask-form" onSubmit={onSubmit}>
        <label htmlFor="ask-input" className="sr-only">
          Your question
        </label>
        <input
          id="ask-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="Ask a question…"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary" disabled={pending || !input.trim()}>
          Ask
        </button>
      </form>
      <p className="ask-note">I use public portfolio information. Check the linked sources for details.</p>
    </section>
  );
}
