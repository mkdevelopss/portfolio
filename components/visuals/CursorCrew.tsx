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
type Mode = "write" | "place" | "fit" | "guide";
type Rect = Point & { w: number; h: number };
type Task = {
  element: HTMLElement;
  mode: Mode;
  start: number;
  duration: number;
  from?: Point;
  box?: Rect;
  fixed: boolean;
  intro: boolean;
  reverse: boolean;
  travel: number;
  ink?: ReturnType<typeof prepareText>;
};
type Editor = {
  pointer: SVGSVGElement;
  frame: HTMLDivElement;
  caret: HTMLDivElement;
  guide: SVGPathElement;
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
  // On a return trip only edit the suffix, leaving the context readable.
  const cut = Math.max(
    1,
    letters.length - 9,
    element.matches("h1")
      ? letters.findIndex((l) => l.node !== letters[0].node)
      : 0,
    letters.findLastIndex(({ node, offset }) =>
      /\s/.test(node.data[offset - 1]),
    ) + 1,
  );
  let i = 0;
  return {
    update(progress: number, reverse: boolean) {
      if (reverse) {
        const deleted =
          clamp(progress / 0.36) - clamp((progress - 0.49) / 0.46);
        i = letters.length - Math.round((letters.length - cut) * deleted);
      } else {
        while (i < letters.length && letters[i].time <= clock * progress) i++;
      }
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

// Observe stable containers. Individual cards can change under search,
// filters or swipe without replacing their section.
const targets = [
  ".orbit h1",
  "main section h2",
  ".reel-frame",
  ".preview-row",
  ".vp-stats",
  ".experiments article",
  ".vp-quicklinks",
  ".journey-card",
  ".portrait",
  ".avatar",
  ".principles li",
  ".interests",
  ".skill-card",
  ".closing-note",
  ".closing-mail",
  ".closing-links",
  ".footer-name",
  ".footer-base",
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
      pointer: layer.querySelectorAll<SVGSVGElement>(".crew-pointer")[i],
      frame: layer.querySelectorAll<HTMLDivElement>(".crew-frame")[i],
      caret: layer.querySelectorAll<HTMLDivElement>(".crew-caret")[i],
      guide: layer.querySelectorAll<SVGPathElement>(".crew-guide path")[i],
      point: {
        x: innerWidth * 0.5 + Math.sin(i * 4) * 48,
        y: innerHeight * 0.45 + Math.cos(i * 4) * 35,
      },
      queue: [],
    }));
    let enabled = false,
      opened = false,
      raf = 0;
    const waiting = new Set<HTMLElement>();
    const visited = new WeakSet<HTMLElement>();
    let lastY = scrollY;
    let goingBack = false;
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
      delete editor.caret.dataset.undo;
      delete editor.frame.dataset.snap;
      editor.guide.removeAttribute("d");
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
      const start =
        task.reverse && (write || mode === "guide")
          ? { x: x + w, y: write ? y + h * 0.8 : y }
          : { x, y: mode === "guide" ? y + Math.min(h, 52) : y };
      if (age < travel) {
        glide(editor, task.from, start, age / travel);
        return;
      }
      const p = clamp((age - travel) / duration);
      if (write && hidden) {
        if (!task.ink) task.ink = prepareText(el, hidden);
        delete el.dataset.staged;
        const tip = task.ink?.update(p, task.reverse);
        editor.caret.toggleAttribute("data-undo", task.reverse && p < 0.49);
        if (tip) {
          const ch = tip.height * 0.78;
          editor.caret.hidden = false;
          editor.caret.style.height = ch + "px";
          editor.caret.style.background = editor.color;
          move(editor.caret, tip.x, tip.top + tip.height * 0.1);
          movePointer(editor, { x: tip.x + 4, y: tip.top + tip.height * 0.83 });
          if (el.matches("h1,h2")) outline(editor, box, false);
        }
      } else if (mode === "guide") {
        // Trace the top edge as a designer would with a pen tool. The
        // pointer and the line share one path, including the rounded corner.
        const height = Math.min(52, h);
        const radius = Math.min(14, height / 2, w / 2);
        const path = editor.guide;
        if (!path.hasAttribute("d")) {
          path.setAttribute(
            "d",
            `M0 ${height} V${radius} Q0 0 ${radius} 0 H${w}`,
          );
        }
        move(path, x, y);
        const length = path.getTotalLength();
        const progress = ease(clamp(p / 0.9));
        const extent = length * (task.reverse ? 1 - progress : progress);
        path.style.strokeDasharray = `${extent} ${length + 1}`;
        const tip = path.getPointAtLength(extent);
        movePointer(editor, { x: x + tip.x, y: y + tip.y });
      } else if (mode === "fit") {
        // Draw a frame, size the real preview from its corner, then hold
        // the snapped selection for a beat before picking up the next one.
        const scale = ease(clamp(p / 0.84));
        const area = { x, y, w: w * scale, h: h * scale };
        outline(editor, area, true);
        editor.frame.toggleAttribute("data-snap", scale > 0.98);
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
          park(editor, editors.indexOf(editor), now, !task.intro);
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
      if (waiting.size && !busy) enter();
      if (busy) schedule();
    }
    function assign(
      editor: Editor,
      element: HTMLElement,
      mode: Mode,
      start: number,
      duration: number,
      intro = false,
      reverse = false,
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
      const travel = intro ? 310 : 280;
      const previous = editor.queue.at(-1);
      if (!intro && previous) {
        start = Math.max(
          start,
          previous.start + previous.duration + previous.travel + 40,
        );
      }
      // Queued secondary edits should not leave holes while waiting.
      if (
        !reverse &&
        mode !== "guide" &&
        (intro || mode === "fit" || !previous)
      ) {
        element.dataset.staged = mode;
      }
      delete editor.pointer.dataset.idle;
      editor.rest = undefined;
      editor.queue.push({
        element,
        mode,
        start,
        duration,
        fixed,
        intro,
        reverse,
        travel,
      });
      schedule();
    }

    function edit(el: HTMLElement, mode: Mode, reverse: boolean, delay = 0) {
      const rect = el.getBoundingClientRect();
      const now = performance.now();
      const write = mode === "write";
      const duration = write
        ? reverse
          ? 1070
          : Math.min(1260, Math.max(480, (el.textContent?.length ?? 0) * 51))
        : mode === "guide"
          ? Math.min(940, Math.max(480, rect.width * 1.35))
          : mode === "fit"
            ? rect.width > 510
              ? 960
              : innerWidth <= 760
                ? 790
                : 580
            : 520;
      // A dedicated writer and designer keep the project area calm.
      // Outside the galleries, use a third cursor to share consecutive cards.
      const inGallery = !!el.closest("#live,#projects,#github");
      const pool = inGallery
        ? [editors[write ? 0 : 4]]
        : innerWidth < 760
          ? [editors[0], editors[4]]
          : [editors[0], editors[4], editors[2]];
      const cost = (editor: Editor) => {
        const last = editor.queue.at(-1);
        if (last) return 1800 + last.start + last.travel + last.duration - now;
        const x = reverse ? rect.right : rect.left;
        return Math.hypot(editor.point.x - x, editor.point.y - rect.top);
      };
      const editor = pool.reduce((best, e) =>
        cost(e) < cost(best) ? e : best,
      );
      assign(editor, el, mode, now + delay, duration, false, reverse);
    }

    function build(target: HTMLElement, reverse: boolean) {
      if (target.matches("h1,h2,.footer-name,.closing-note")) {
        edit(target, "write", reverse);
      } else if (target.matches(".preview-row")) {
        const track = target.querySelector<HTMLElement>(".preview-track")!;
        const bounds = track.getBoundingClientRect();
        const cards = [...track.children].filter((item) => {
          const rect = item.getBoundingClientRect();
          return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
        });
        const title = cards[0]?.querySelector<HTMLElement>("h3");
        if (title && !reverse) edit(title, "write", false, 380);
        for (const item of cards) {
          const cover = item.querySelector<HTMLElement>(
            ".work-preview,.repo-shot",
          );
          if (cover) {
            edit(cover, reverse ? "guide" : "fit", reverse, 60);
            if (reverse) break;
          }
        }
      } else if (target.matches(".reel-frame,.avatar,.portrait")) {
        edit(target, reverse ? "guide" : "fit", reverse, 70);
      } else if (target.matches(".closing-mail,.closing-links")) {
        edit(target, reverse ? "guide" : "place", reverse, 210);
      } else {
        const label = target.querySelector<HTMLElement>("h3,.label,dd,strong");
        if (reverse) {
          edit(target, "guide", true);
          return;
        }
        if (label) edit(label, "write", false);
        if (
          !label ||
          target.matches(
            ".journey-card,.experiments article,.vp-stats,.vp-quicklinks",
          )
        ) {
          edit(target, "guide", reverse, 80);
        }
      }
    }

    // Keep targets observed. Leaving the viewport re-arms them, while
    // scrolling within the same section never restarts its animation.
    function enter() {
      if (!enabled) return;
      for (const el of waiting) {
        if (!el.isConnected) {
          waiting.delete(el);
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 100 || rect.top >= innerHeight - 12) continue;
        if (el.matches(".preview-row") && rect.top > innerHeight - 104)
          continue;
        if (editors.some((e) => e.queue.some((t) => t.intro))) continue;
        if (rect.top < 55 && goingBack) continue;
        waiting.delete(el);
        if (el.matches("h1") && !goingBack) continue;
        if (
          el.matches(".preview-row") &&
          document.activeElement?.closest(".archive-tools,.filters")
        )
          continue;
        if (
          !rect.width ||
          !rect.height ||
          (el.contains(document.activeElement) && !el.matches(".preview-row"))
        )
          continue;
        if (editors.some((e) => e.queue.some((t) => el.contains(t.element))))
          continue;
        const reverse = goingBack && (visited.has(el) || el.matches("h1,h2"));
        visited.add(el);
        build(el, reverse);
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!enabled) return;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) waiting.add(el);
          else waiting.delete(el);
        }
        enter();
      },
      { rootMargin: "-50px 0px 0px" },
    );

    function observeTargets() {
      document.querySelectorAll<HTMLElement>(targets).forEach((el) => {
        if (!el.closest("dialog")) observer.observe(el);
      });
    }

    function runIntro(now: number) {
      intro.forEach((steps, i) => {
        for (const [selector, mode, delay, duration] of steps) {
          const element = document.querySelector<HTMLElement>(selector);
          if (element)
            assign(editors[i], element, mode, now + delay, duration, true);
        }
      });
    }
    const replay = study.querySelector(".replay-build");
    const replayIntro = () => {
      if (!enabled) return;
      settle();
      window.scrollTo({ top: 0, behavior: "instant" });
      lastY = 0;
      goingBack = false;
      runIntro(performance.now());
    };
    replay?.addEventListener("click", replayIntro);
    function sync() {
      enabled =
        !motion.matches && study.getAttribute("data-playing") === "true";
      if (!enabled) {
        observer.disconnect();
        waiting.clear();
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
      const initialView =
        !opened && scrollY < 50 && (!location.hash || location.hash === "#top");
      const startAtTop =
        initialView && fallback && Number(fallback.currentTime) < 900;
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
      if (startAtTop) runIntro(now);
      editors.forEach((editor, i) => {
        if (!editor.queue.length) park(editor, i, now);
      });
      const heading = document.querySelector<HTMLElement>(".orbit h1")!;
      visited.add(heading);
      // Slow hydration may find the complete hero already painted.
      // Make a short revision instead of blanking the finished content.
      if (initialView && !startAtTop) {
        edit(heading, "write", true);
        edit(study as HTMLElement, "guide", false, 80);
      }
      observeTargets();
      schedule();
    }

    // Give control back immediately on a swipe, key press, search, or
    // anchor jump. Never leave an unfinished selection on a moving row.
    function finishScrollEdits(onlyOffscreen = false) {
      for (const editor of editors) {
        const { queue } = editor;
        if (!queue.length || queue[0].intro) continue;
        const previous = queue[0];
        while (queue.length) {
          if (onlyOffscreen) {
            const rect = queue[0].element.getBoundingClientRect();
            if (
              queue[0].element.isConnected &&
              rect.bottom >= 60 &&
              rect.top < innerHeight
            )
              break;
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
    // A browse gesture gets one small alignment stroke after snapping,
    // without hiding the image a visitor has just asked to see.
    let swipeTimer = 0;
    const scrollRow = (event: Event) => {
      const track = event.target;
      if (
        !enabled ||
        !(track instanceof HTMLElement) ||
        !track.matches(".preview-track")
      )
        return;
      finishScrollEdits();
      clearTimeout(swipeTimer);
      swipeTimer = window.setTimeout(() => {
        if (
          !enabled ||
          !track.isConnected ||
          document.querySelector("dialog[open]")
        )
          return;
        const left = track.getBoundingClientRect().left;
        const active = [...track.children].find(
          (child) => Math.abs(child.getBoundingClientRect().left - left) < 3,
        );
        const item = active?.querySelector<HTMLElement>(
          ".work-preview,.repo-shot",
        );
        if (item) edit(item, "guide", false);
      }, 160);
    };
    // Filtering replaces the row, so register its new DOM node. Never
    // restart the entrance while the visitor is typing into search.
    let currentRow = document.querySelector("#projects .preview-row");
    const replacement = new MutationObserver(() => {
      if (currentRow) {
        observer.unobserve(currentRow);
        waiting.delete(currentRow as HTMLElement);
      }
      const row = document.querySelector<HTMLElement>("#projects .preview-row");
      currentRow = row;
      if (!row || !enabled) return;
      visited.add(row);
      observer.observe(row);
    });
    const archive = document.querySelector("#projects .container");
    if (archive) replacement.observe(archive, { childList: true });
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
      clearTimeout(swipeTimer);
      if (
        event.target instanceof Element &&
        event.target.closest(
          ".portfolio-work :is(a,button,input,select,.preview-track,.reel-frame)",
        )
      ) {
        finishScrollEdits();
        return;
      }
      if (
        event.target instanceof Element &&
        event.target.closest("[data-staged],[data-writing]")
      )
        settle();
    };
    const scroll = () => {
      if (Math.abs(scrollY - lastY) > innerHeight * 0.55) finishScrollEdits();
      if (scrollY !== lastY) goingBack = scrollY < lastY;
      lastY = scrollY;
      finishScrollEdits(true);
      if (
        enabled &&
        scrollY > innerHeight * 0.3 &&
        editors.some((editor) => editor.queue.some((task) => task.intro))
      )
        settle();
      enter();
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
      replay?.removeEventListener("click", replayIntro);
      delete layer.dataset.started;
      delete layer.dataset.ready;
      settle();
      monitor.disconnect();
      replacement.disconnect();
      clearTimeout(swipeTimer);
      waiting.clear();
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
          <svg className="crew-guide" overflow="visible" width="1" height="1">
            <path
              fill="none"
              stroke={c}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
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
