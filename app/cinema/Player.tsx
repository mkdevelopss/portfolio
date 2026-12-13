"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { chapters, film } from "@/data/tours";

type Entry = { slug: string; id: string; name: string; prompt: string };

function clock(time: number) {
  return Math.floor(time / 60) + ":" + String(Math.floor(time % 60)).padStart(2, "0");
}

export default function Player({ films }: { films: Entry[] }) {
  const [selected, select] = useState(0);
  const [chapter, setChapter] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const current = films[selected];
  const feature = current.id === "fooddora";
  const { path, duration, note } = film(current.id);

  function jump(time: number) {
    const player = video.current;
    if (!player) return;
    player.currentTime = time;
    void player.play().catch(() => player.focus());
    if (window.innerWidth < 800) player.scrollIntoView({ block: "center" });
  }

  return (
    <div className="cinema-grid">
      <video key={path} ref={video} aria-label={current.name + " film"} controls playsInline
        poster={path + ".jpg"} src={path + ".mp4"} preload="none"
        onTimeUpdate={event => {
          if (!feature) return;
          const time = event.currentTarget.currentTime;
          setChapter(chapters.filter(([start]) => start <= time).length - 1);
        }} />
      <div className="cinema-info">
        <label>Film library
          <select value={selected} onChange={e => { select(Number(e.target.value)); setChapter(0); }}>
            {films.map(({ id, name }, i) => <option key={id} value={i}>{name} · {film(id).duration}</option>)}
          </select>
        </label>
        <article>
          <small>{feature ? "Feature film" : "Short preview"}　/　{duration}</small>
          <h1>{feature ? "FoodDora at Table 7" : current.name}</h1>
          <p>{current.prompt}</p>
          {feature && <section aria-label="Chapters" className="cinema-chapters">
            {chapters.map(([start, title], i) =>
              <button key={start} aria-current={chapter === i ? "true" : undefined} onClick={() => jump(start)}>
                <span>{clock(start)}</span>{title}
              </button>)}
          </section>}
          <footer>
            <p>{note}</p>
            <Link prefetch={false} href={"/projects/" + current.slug}>Read the case study →</Link>
          </footer>
        </article>
      </div>
    </div>
  );
}
