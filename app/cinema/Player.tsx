"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Entry = { href: string; name: string; duration: string };
type Props = {
  films: Entry[];
  current: Entry & { id: string; slug: string; path: string; prompt: string; note: string };
  chapters: [number, string][];
};

function clock(time: number) {
  return Math.floor(time / 60) + ":" + String(Math.floor(time % 60)).padStart(2, "0");
}

export default function Player({ films, current, chapters }: Props) {
  const router = useRouter();
  const [chapter, setChapter] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const { name, duration, path, href } = current;

  function jump(time: number) {
    const player = video.current;
    if (!player) return;
    player.currentTime = time;
    void player.play().catch(() => player.focus());
    if (window.innerWidth < 800) player.scrollIntoView({ block: "center" });
  }

  return (
    <div className="cinema-grid">
      <video ref={video} aria-label={name + " film"} controls playsInline
        poster={path + ".jpg"} src={path + ".mp4"} preload="none"
        onTimeUpdate={event => {
          const time = event.currentTarget.currentTime;
          setChapter(chapters.filter(([start]) => start <= time).length - 1);
        }} />
      <div className="cinema-info">
        <label>Film library
          <select value={href} onChange={e => {
            video.current?.pause();
            router.push(e.target.value);
          }}>
            {films.map(f => <option key={f.href} value={f.href}>{f.name} · {f.duration}</option>)}
          </select>
        </label>
        <article>
          <small>{duration.startsWith("00") ? "Short film" : "Feature film"}　/　{duration}</small>
          <h1>{current.id === "fooddora" ? "FoodDora at Table 7" : name}</h1>
          <p>{current.prompt}</p>
          <section aria-label="Chapters" className="cinema-chapters">
            {chapters.map(([start, title], i) =>
              <button key={start} aria-current={chapter === i ? "true" : undefined} onClick={() => jump(start)}>
                <span>{clock(start)}</span>{title}
              </button>)}
          </section>
          <footer>
            <p>{current.note}</p>
            <Link prefetch={false} href={"/projects/" + current.slug}>Read the case study →</Link>
            <a href={path + ".mp4"} download>Download MP4</a>
          </footer>
        </article>
      </div>
    </div>
  );
}
