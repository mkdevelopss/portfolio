"use client";

import { useEffect, useRef } from "react";

const colors = [
  "#58dfff",
  "#ff90b7",
  "#b796ff",
  "#ffcb57",
  "#58f0bd",
  "#ff8957",
  "#b6ed74",
  "#fb92ee",
];
// Rest in the margins between edits, clear of the links and the chat button.
const margins = [
  [0.031, 0.33],
  [0.94, 0.164],
  [0.963, 0.732],
  [0.047, 0.879],
  [0.016, 0.701],
  [0.957, 0.445],
  [0.062, 0.179],
  [0.911, 0.853],
];
const clamp = (n: number) => Math.min(1, Math.max(n, 0));
const ease = (n: number) => n * n * (3 - 2 * n);
type Point = { x: number; y: number };
type Mode = "write" | "place" | "fit";
type Rect = Point & { w: number; h: number };
type Task = {
  element: HTMLElement;
  mode: Mode;
  start: number;
  duration: number;
  from?: Point;
  box?: Rect;
  fixed: boolean;
  work: boolean;
  travel: number;
  ink?: ReturnType<typeof prepareText>;
};
type Editor = {
  pointer: SVGSVGElement;
  frame: HTMLDivElement;
  caret: HTMLDivElement;
  color: string;
  point: Point;
  queue: Task[];
  rest?: { from: Point; start: number; to: Point };
};

// Reserve the finished text's exact line breaks and move one insertion point
// per grapheme. The original text stays searchable and available to readers.
function prepareText(element: HTMLElement, hidden: Highlight) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const letters: { node: Text; offset: number; time: number }[] = [];
  let clock = 0;
  let node: Node | null;
  const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
  while ((node = walker.nextNode())) {
    const text = node as Text;
    if (text.parentElement?.closest(".sr-only")) continue;
    for (const { segment, index } of segmenter.segment(text.data)) {
      clock +=
        0.83 +
        0.32 * Math.sin(letters.length * 4.1) +
        (segment === " " ? 0.4 : /[.,]/.test(segment) ? 1 : 0);
      letters.push({ node: text, offset: index + segment.length, time: clock });
    }
    // Pause slightly when the writer moves to a new line.
    clock += 1.3;
  }
  if (!letters.length) return;
  const tail = document.createRange();
  tail.selectNodeContents(element);
  const tip = document.createRange();
  element.dataset.writing = "";
  hidden.add(tail);
  let i = 0;
  return {
    update(progress: number) {
      while (i < letters.length && letters[i].time <= clock * progress) i++;
      const { node, offset } = letters[Math.max(i - 1, 0)];
      tail.setStart(node, i ? offset : 0);
      tip.setStart(node, i ? offset : 0);
      tip.collapse(true);
      return tip.getBoundingClientRect();
    },
    finish() {
      hidden.delete(tail);
      delete element.dataset.writing;
    },
  };
}

// Each row is a sequence for one pointer. Jobs in the same row are consecutive.
type Step = [selector: string, mode: Mode, delay: number, duration: number];
const intro: Step[][] = [
  [
    [".orbit h1", "write", 0, 1240],
    [".orbit .social", "place", 1700, 400],
  ],
  [
    [".site-header .brand", "place", 0, 330],
    [".orbit .role", "write", 790, 1250],
  ],
  [
    [".sculpture", "place", 140, 1170],
    [".orbit-foot span", "place", 1720, 350],
  ],
  [
    [".orbit .signal", "write", 180, 720],
    [".orbit .bio", "write", 1360, 2100],
  ],
  [
    [".nav-desktop", "place", 60, 600],
    [".orbit-actions a:first-child", "place", 1710, 550],
  ],
  [
    [".header-actions", "place", 300, 520],
    [".orbit-actions a:nth-child(2)", "place", 1950, 530],
  ],
  [
    [".orbit-foot a", "place", 290, 440],
    [".specialties", "write", 1550, 1150],
  ],
  [[".agent-launch", "place", 420, 650]],
];

const textTargets =
  "main section:not(.orbit) h2,.closing-note,.section-head .eyebrow";
const parts = [
  ".journey-card",
  ".portrait",
  ".about-copy",
  ".skill-card",
  ".closing-status",
  ".closing-mail",
  ".closing-links",
].join(",");
const move = (el: HTMLElement | SVGElement, x: number, y: number) => {
  el.style.transform = `translate3d(${x}px,${y}px,0)`;
};

function release(task: Task) {
  task.ink?.finish();
  delete task.element.dataset.staged;
  task.element.style.removeProperty("translate");
  if (task.mode === "fit") {
    delete task.element.dataset.fitting;
    task.element.style.removeProperty("scale");
  }
}

export function CursorCrew() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = ref.current!;
    const study = document.querySelector(".sculpture")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const hidden =
      typeof Highlight !== "undefined" && typeof Intl.Segmenter !== "undefined"
        ? new Highlight()
        : undefined;
    if (hidden) CSS.highlights.set("pending-ink", hidden);
    const editors: Editor[] = colors.map((color, i) => ({
      color,
      pointer: layer.querySelectorAll<SVGSVGElement>("svg")[i],
      frame: layer.querySelectorAll<HTMLDivElement>(".crew-frame")[i],
      caret: layer.querySelectorAll<HTMLDivElement>(".crew-caret")[i],
      point: {
        x: innerWidth * 0.5 + Math.sin(i * 4) * 48,
        y: innerHeight * 0.45 + Math.cos(i * 4) * 35,
      },
      queue: [],
    }));
    let enabled = false,
      opened = false,
      raf = 0;
    const seen = new WeakSet<Element>();
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    function movePointer(editor: Editor, point: Point) {
      editor.point = point;
      move(editor.pointer, point.x, point.y);
    }
    function glide(editor: Editor, from: Point, to: Point, t: number) {
      const p = ease(clamp(t));
      const curve = Math.sin(p * Math.PI) * 0.14;
      const dx = to.x - from.x,
        dy = to.y - from.y;
      movePointer(editor, {
        x: from.x + p * dx - curve * dy,
        y: from.y + p * dy + curve * dx,
      });
    }
    function park(editor: Editor, i: number, now: number, nearby = false) {
      const [u, v] = margins[i];
      const to = {
        x:
          innerWidth < 980
            ? u < 0.5
              ? 3 + u * 90
              : innerWidth - 15 - (1 - u) * 76
            : u * innerWidth,
        y: innerHeight * v,
      };
      if (nearby) {
        to.x = editor.point.x > innerWidth / 2 ? innerWidth - 20 : 6;
        to.y = Math.min(innerHeight * 0.8, Math.max(105, editor.point.y + 38));
      }
      editor.rest = { from: editor.point, to, start: now + 90 + i * 27 };
    }
    function clean(editor: Editor) {
      editor.frame.hidden = editor.caret.hidden = true;
      delete editor.pointer.dataset.drag;
    }
    function settle() {
      cancelAnimationFrame(raf);
      raf = 0;
      editors.forEach((editor, i) => {
        editor.queue.forEach(release);
        editor.queue = [];
        clean(editor);
        park(editor, i, performance.now());
      });
      if (enabled) schedule();
    }
    function measure(task: Task) {
      const el = task.element;
      let rect = el.getBoundingClientRect();
      if (task.mode === "write") {
        const range = document.createRange();
        range.selectNodeContents(el);
        const text = range.getBoundingClientRect();
        if (text.width) rect = text;
      }
      const padding = task.mode === "write" ? 3 : 0;
      return {
        x: rect.left - padding,
        y: rect.top - padding + (task.fixed ? 0 : scrollY),
        w: rect.width + 2 * padding,
        h: rect.height + 2 * padding,
      };
    }
    function outline(editor: Editor, box: Rect, sizing: boolean) {
      const { frame } = editor;
      frame.hidden = false;
      move(frame, box.x, box.y);
      frame.style.width = box.w + "px";
      frame.style.height = box.h + "px";
      if (sizing && box.w > 74)
        frame.dataset.size = Math.round(box.w) + " × " + Math.round(box.h);
      else delete frame.dataset.size;
    }
    function render(editor: Editor, task: Task, now: number) {
      const { element: el, mode, duration, travel } = task;
      const age = now - task.start;
      if (age < 0) return;
      const preview = el.matches(".sculpture");
      const write = mode === "write";
      task.from ??= editor.point;
      task.box ??= measure(task);
      const box = { ...task.box, y: task.box.y - (task.fixed ? 0 : scrollY) };
      const { x, y, w, h } = box;
      const start = { x, y };
      if (age < travel) {
        glide(editor, task.from, start, age / travel);
        return;
      }
      const p = clamp((age - travel) / duration);
      if (write && hidden) {
        if (!task.ink) task.ink = prepareText(el, hidden);
        delete el.dataset.staged;
        const tip = task.ink?.update(p);
        if (tip) {
          const ch = tip.height * 0.78;
          editor.caret.hidden = false;
          editor.caret.style.height = ch + "px";
          editor.caret.style.background = editor.color;
          move(editor.caret, tip.x, tip.top + tip.height * 0.1);
          movePointer(editor, { x: tip.x + 4, y: tip.top + tip.height * 0.83 });
          if (el.matches("h1,h2")) outline(editor, box, false);
        }
      } else if (mode === "fit") {
        // Draw a frame, size the real preview from its corner, then hold
        // the snapped selection for a beat before picking up the next one.
        const scale = ease(clamp(p / 0.84));
        const area = { x, y, w: w * scale, h: h * scale };
        outline(editor, area, true);
        movePointer(editor, { x: x + area.w, y: y + area.h });
        if (scale < 0.34) {
          editor.pointer.dataset.drag = "";
        } else {
          delete editor.pointer.dataset.drag;
          delete el.dataset.staged;
          if (!el.hasAttribute("data-fitting")) el.dataset.fitting = "";
          el.style.scale = String(scale);
        }
      } else {
        // The same pointer pulls the opposite handle, then nudges the item
        // into its final position before moving to its next assignment.
        const sizing = p < 0.68;
        const amount = ease(clamp(p / 0.68));
        const drift = 1 - ease(clamp((p - 0.68) / 0.32));
        const dx = sizing ? 0 : -9 * drift,
          dy = sizing ? 0 : 7 * drift;
        const area = {
          x: x + dx,
          y: y + dy,
          w: Math.max(1, w * amount),
          h: Math.max(1, h * amount),
        };
        outline(editor, area, sizing || preview);
        if (sizing) editor.pointer.dataset.drag = "";
        else {
          delete editor.pointer.dataset.drag;
          delete el.dataset.staged;
          el.style.translate = dx + "px " + dy + "px";
        }
        movePointer(editor, { x: area.x + area.w, y: area.y + area.h });
      }
      if (p === 1 || !el.isConnected) {
        release(task);
        clean(editor);
        editor.queue.shift();
        if (!editor.queue.length) {
          park(editor, editors.indexOf(editor), now, mode === "fit");
        }
      }
    }
    function draw(now: number) {
      raf = 0;
      let busy = false;
      for (const editor of editors) {
        const task = editor.queue[0];
        if (task) {
          busy = true;
          render(editor, task, now);
        } else if (editor.rest) {
          const { from, to, start } = editor.rest;
          glide(editor, from, to, (now - start) / 700);
          if (now >= start + 700) {
            editor.rest = undefined;
            editor.pointer.dataset.idle = "";
          } else busy = true;
        }
      }
      if (busy) schedule();
    }
    function assign(
      editor: Editor,
      element: HTMLElement,
      mode: Mode,
      start: number,
      duration: number,
    ) {
      const rect = element.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        rect.bottom <= 0 ||
        rect.top >= innerHeight
      )
        return;
      const fixed = !!element.closest(".site-header,.agent-launch");
      const work = !!element.closest(".portfolio-work");
      const travel = work
        ? 320
        : element.closest(".orbit,.site-header")
          ? 310
          : 220;
      const previous = editor.queue.at(-1);
      if (work && previous) {
        start = Math.max(
          start,
          previous.start + previous.duration + previous.travel + 45,
        );
      }
      delete editor.pointer.dataset.idle;
      element.dataset.staged = mode;
      editor.rest = undefined;
      editor.queue.push({
        element,
        mode,
        start,
        duration,
        fixed,
        work,
        travel,
      });
      schedule();
    }

    // One writer and one designer per section. Start close to the work
    // and observe whole rows so swiping never replays the entrance.
    function buildWork(target: HTMLElement, now: number) {
      const writing = target.matches("h2, h3");
      const { left, top } = target.getBoundingClientRect();
      const distance = (e: Editor) =>
        Math.hypot(e.point.x - left, e.point.y - top);
      const active = editors.find((e) => e.queue[0]?.mode === "fit");
      const editor = writing
        ? editors[0]
        : (active ??
          editors.reduce((best, candidate) => {
            if (candidate === editors[0] || candidate.queue.length) return best;
            return distance(candidate) < distance(best) ? candidate : best;
          }, editors[4]));
      if (editor.queue.some((task) => !task.work)) return;

      if (writing) {
        const duration = Math.min(
          1050,
          Math.max(580, (target.textContent?.length ?? 0) * 53),
        );
        const delay = target.matches("h3") ? 420 : 0;
        assign(editor, target, "write", now + delay, duration);
        return;
      }
      if (target.matches(".reel-frame")) {
        assign(editor, target, "fit", now + 90, 980);
        return;
      }

      const row = target.getBoundingClientRect();
      const covers = target.querySelectorAll<HTMLElement>(
        ".work-preview,.repo-shot",
      );
      for (const cover of covers) {
        const rect = cover.getBoundingClientRect();
        if (rect.left < row.left - 1 || rect.right > row.right + 1) continue;
        assign(editor, cover, "fit", now + 80, innerWidth <= 760 ? 850 : 580);
      }
    }

    const workObserver = new IntersectionObserver(
      (entries) => {
        if (!enabled) return;
        for (const entry of entries) {
          if (!entry.isIntersecting || seen.has(entry.target)) continue;
          const target = entry.target as HTMLElement;
          workObserver.unobserve(target);
          seen.add(target);
          if (
            target.getBoundingClientRect().top < 55 ||
            target.closest("section")?.contains(document.activeElement)
          )
            continue;
          buildWork(target, performance.now());
        }
      },
      { rootMargin: "-65px 0px -100px" },
    );

    const observer = new IntersectionObserver(
      (entries) => {
        if (!enabled) return;
        const batch = entries.filter(
          (e) => e.isIntersecting && !seen.has(e.target),
        );
        const now = performance.now();
        // Give the heading first choice of editor on an anchor jump.
        batch.sort(
          (a, b) =>
            Number(b.target.matches("h2")) - Number(a.target.matches("h2")),
        );
        let offset = 0;
        for (const { target } of batch) {
          seen.add(target);
          observer.unobserve(target);
          const el = target as HTMLElement;
          const editor = editors.find((e) => !e.queue.length);
          if (!editor) continue;
          const write = el.matches(textTargets);
          const time = write
            ? Math.min(1350, Math.max(510, (el.textContent?.length || 0) * 41))
            : 415;
          // Stagger neighbouring items so each handle has its own rhythm.
          const delay = el.matches(".closing-mail,.closing-links")
            ? 610 + offset
            : offset;
          assign(editor, el, write ? "write" : "place", now + delay, time);
          offset += el.closest(".closing") ? 95 : 44;
        }
      },
      { rootMargin: "-6% 0px -2% 0px" },
    );

    function sync() {
      enabled =
        !motion.matches && study.getAttribute("data-playing") === "true";
      if (!enabled) {
        observer.disconnect();
        workObserver.disconnect();
        delete layer.dataset.ready;
        settle();
        return;
      }
      const now = performance.now();
      const fallback = document
        .querySelector(".orbit-grid")
        ?.getAnimations()
        .find(
          (a) => a instanceof CSSAnimation && a.animationName === "orbit-enter",
        );
      const startAtTop =
        !opened &&
        scrollY < 50 &&
        fallback &&
        Number(fallback.currentTime) < 900;
      opened = true;
      layer.dataset.ready = "true";
      layer.dataset.started = "true";
      editors.forEach((editor, i) => {
        if (!editor.pointer.style.transform) {
          if (
            !startAtTop ||
            i === 6 ||
            i === 7 ||
            (i === 4 && innerWidth <= 1080)
          ) {
            park(editor, i, now);
            movePointer(editor, editor.rest!.to);
          } else movePointer(editor, editor.point);
        }
      });
      if (startAtTop) {
        intro.forEach((steps, i) => {
          for (const [selector, mode, delay, duration] of steps) {
            const element = document.querySelector<HTMLElement>(selector);
            if (element)
              assign(editors[i], element, mode, now + delay, duration);
          }
        });
      }
      editors.forEach((editor, i) => {
        if (!editor.queue.length) park(editor, i, now);
      });
      document.querySelectorAll(textTargets + "," + parts).forEach((el) => {
        if (!el.closest(".portfolio-work") && !seen.has(el))
          observer.observe(el);
      });
      document
        .querySelectorAll(
          ".portfolio-work :is(h2,.reel-frame,.preview-track,.preview-track > li:first-child h3,.experiments article:first-child h3)",
        )
        .forEach((el) => {
          if (!seen.has(el)) workObserver.observe(el);
        });
      schedule();
    }

    // Give control back immediately on a swipe, key press, search, or
    // anchor jump. Never leave an unfinished selection on a moving row.
    function finishWork(onlyOffscreen = false) {
      for (const editor of editors) {
        const { queue } = editor;
        if (!queue[0]?.work) continue;
        const previous = queue[0];
        while (queue.length) {
          if (onlyOffscreen) {
            const rect = queue[0].element.getBoundingClientRect();
            if (rect.bottom >= 65 && rect.top < innerHeight) break;
          }
          release(queue.shift()!);
        }
        if (previous === queue[0]) continue;
        clean(editor);
        const now = performance.now();
        if (!queue.length) {
          park(editor, editors.indexOf(editor), now, true);
        } else {
          // A jump can skip Live sites but still land on Selected work.
          // Start the first visible edit now and preserve the gaps after it.
          const delta = now - queue[0].start;
          for (const task of queue) task.start += delta;
        }
      }
    }
    const scrollRow = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.matches(".preview-track")
      )
        finishWork();
    };
    const monitor = new MutationObserver(sync);
    monitor.observe(study, {
      attributes: true,
      attributeFilter: ["data-playing"],
    });
    let width = innerWidth;
    const resize = () => {
      if (width !== innerWidth || width > 800) settle();
      width = innerWidth;
    };
    // Keyboard and pointer input always take priority over the presentation.
    const interact = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(
          ".portfolio-work :is(a,button,input,select,.preview-track,.reel-frame)",
        )
      ) {
        finishWork();
        return;
      }
      if (
        event.target instanceof Element &&
        event.target.closest("[data-staged],[data-writing]")
      )
        settle();
    };
    const scroll = () => {
      finishWork(true);
      if (
        enabled &&
        scrollY > innerHeight * 0.3 &&
        editors.some((editor) =>
          editor.queue.some((task) => task.element.closest(".orbit")),
        )
      )
        settle();
    };
    sync();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("scroll", scrollRow, true);
    document.addEventListener("focusin", interact);
    document.addEventListener("pointerdown", interact);
    motion.addEventListener("change", sync);
    return () => {
      enabled = false;
      settle();
      monitor.disconnect();
      workObserver.disconnect();
      document.removeEventListener("scroll", scrollRow, true);
      observer.disconnect();
      if (hidden) CSS.highlights.delete("pending-ink");
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("focusin", interact);
      document.removeEventListener("pointerdown", interact);
      motion.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className="cursor-crew" ref={ref} aria-hidden="true">
      {colors.map((c) => (
        <div key={c}>
          <div className="crew-frame" hidden>
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="crew-caret" hidden />
          <svg className="crew-pointer" viewBox="0 0 18 21" overflow="visible">
            <path
              className="arrow-tool"
              fill={c}
              stroke="white"
              strokeWidth="1.1"
              strokeLinejoin="round"
              d="M0 0L16 11.6L8.7 12.8L5.3 18.5Z"
            />
            <path
              className="draw-tool"
              stroke={c}
              strokeWidth="2.3"
              d="M-7 0H7M0 -7V7"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
