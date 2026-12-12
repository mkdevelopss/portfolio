"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "@/components/ui/Icons";

type Props = {
  name: string;
  count: number;
  children: ReactNode;
};

// Keep every preview in the document. Let the browser handle touch, trackpad,
// tab focus and snapping. The buttons advance by a full visible group.
export function PreviewRow({ name, count, children }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState({ first: 0, size: 1 });
  const { first, size } = position;
  const last = Math.min(first + size, count);

  useEffect(() => {
    const list = track.current!;
    const measure = () => {
      if (list.children.length < 2) return;
      const stride =
        list.children[1].getBoundingClientRect().left -
        list.children[0].getBoundingClientRect().left;
      if (!stride) return;
      const size = Math.max(1, Math.round(list.clientWidth / stride));
      const first = Math.max(
        0,
        Math.min(count - size, Math.round(list.scrollLeft / stride)),
      );
      setPosition((old) =>
        old.first === first && old.size === size ? old : { first, size },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    if (list.firstElementChild) observer.observe(list.firstElementChild);
    list.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, [count]);

  function jump(index: number) {
    const list = track.current!;
    const item = list.children[
      Math.max(0, Math.min(count - size, index))
    ] as HTMLElement;
    list.scrollTo({ left: item.offsetLeft });
  }

  return (
    <div className="preview-row" role="group" aria-label={name}>
      <div className="preview-controls">
        <span role="status" aria-atomic="true">
          {count === 1 ? (
            name === "projects" ? (
              "1 project"
            ) : (
              "1 repository"
            )
          ) : (
            <>
              {first + 1}
              {last > first + 1 && "–" + last} of {count} {name}
            </>
          )}
        </span>
        <div className="preview-progress" aria-hidden="true">
          <i
            style={{
              width: ((last - first) * 100) / count + "%",
              left: (first * 100) / count + "%",
            }}
          />
        </div>
        {count > size && (
          <>
            <button
              type="button"
              aria-label={`Previous ${name}`}
              disabled={!first}
              onClick={() => jump(first - size)}
            >
              <ArrowRight />
            </button>
            <button
              type="button"
              aria-label={`Next ${name}`}
              disabled={last === count}
              onClick={() => jump(last)}
            >
              <ArrowRight />
            </button>
          </>
        )}
      </div>
      <ul
        className="preview-track"
        ref={track}
        aria-label={name}
        tabIndex={count > size ? 0 : -1}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const target = {
            ArrowLeft: first - 1,
            ArrowRight: first + 1,
            Home: 0,
            End: count,
          }[event.key];
          if (typeof target === "number") {
            event.preventDefault();
            jump(target);
          }
        }}
      >
        {children}
      </ul>
    </div>
  );
}
