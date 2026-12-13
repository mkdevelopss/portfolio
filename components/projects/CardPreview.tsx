"use client";
import { Playback } from "@/components/ui/Icons";
import { useRef, type Dispatch, type SetStateAction } from "react";
import type { Project } from "@/data/types";
import { Device, usePlayback } from "./Reel";

export function CardPreview({
  project,
  active,
  setActive,
}: {
  project: Project;
  active: boolean;
  setActive: Dispatch<SetStateAction<string>>;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const { auto, visible } = usePlayback(ref);
  function start() {
    if (auto) setActive(project.slug);
  }
  function stop() {
    setActive((old) => (old === project.slug ? "" : old));
  }
  return (
    <button
      ref={ref}
      className="work-preview preview-film"
      type="button"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") start();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") stop();
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) start();
      }}
      onBlur={stop}
      onClick={() => (active ? stop() : setActive(project.slug))}
      aria-label={(active ? "Stop preview of " : "Play preview of ") + project.title}
    >
      <Device project={project} playing={active && visible} />
      <span>
        <Playback pause={active} />
        {active ? "Stop" : "Preview"}
      </span>
    </button>
  );
}
