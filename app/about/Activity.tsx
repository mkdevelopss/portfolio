"use client";
import { useState } from "react";
type Day = [string, number];
function display(date: string) {
  return new Date(date + "T00:00:00Z").toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export default function Activity({ days, backup }: { days: Day[]; backup: boolean }) {
  const [weeks, setWeeks] = useState(12);
  const shown = days.slice(-weeks * 7);
  const total = shown.reduce((sum, [, n]) => sum + n, 0);
  const peak = shown.reduce((best, d) => (d[1] > best[1] ? d : best));
  const [date, pick] = useState("");
  const day = shown.find((d) => d[0] === date) ?? peak;
  return (
    <section id="activity" className="calendar container">
      <div>
        <p className="eyebrow">
          GitHub / {backup ? "Saved snapshot" : "Public calendar"} · through {display(days.at(-1)![0])}
        </p>
        <h2>{total.toLocaleString("en-US")} contributions</h2>
        <div className="week-filter">
          {[12, 26, 52].map((w) => (
            <button
              key={w}
              aria-pressed={w === weeks}
              onClick={() => {
                setWeeks(w);
                pick("");
              }}
            >
              {w} weeks
            </button>
          ))}
        </div>
        <div className="days-scroll" key={weeks}>
          <div
            className="day-grid"
            style={{ gridTemplateColumns: "repeat(" + weeks + ",1fr)", minWidth: weeks * 23 }}
          >
            {shown.map(([d, n],i) => (
              <button
                key={d}
                tabIndex={d===day[0]?0:-1}
                onKeyDown={e=>{
                  const step=({ArrowDown:1,ArrowUp:-1,ArrowLeft:-7,ArrowRight:7} as Record<string,number>)[e.key];
                  if(!step)return;
                  e.preventDefault();
                  const target=e.currentTarget.parentElement?.children[i+step];
                  if(target instanceof HTMLButtonElement)target.focus();
                }}
                title={display(d) + " · " + n}
                aria-label={display(d) + ", " + n + " contributions"}
                aria-pressed={d === day[0]}
                onMouseEnter={() => pick(d)}
                onFocus={() => pick(d)}
                onClick={() => pick(d)}
                style={{
                  backgroundColor:
                    n === 0
                      ? "var(--line-2)"
                      : n < 3
                        ? "#554892"
                        : n < 8
                          ? "#8263e0"
                          : n < 15
                            ? "#bbabff"
                            : "#63efd1",
                }}
              />
            ))}
          </div>
        </div>
        <output>
          {display(day[0])} · {day[1]} {day[1] === 1 ? "contribution" : "contributions"}
          {day === peak ? " · Peak day" : ""}
        </output>
        <a href="https://github.com/mkdevelopss">View profile →</a>
      </div>
    </section>
  );
}
