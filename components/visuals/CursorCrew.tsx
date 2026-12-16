"use client";
import { useEffect, useRef } from "react";
import { opening, sections, type Layer, type Tool } from "./buildTargets";
import { selectionCanvas } from "./selectionCanvas";
import { textRun } from "./cursorText";

const palette = [
  "#55eafa",
  "#ff87bc",
  "#b89aff",
  "#ffd257",
  "#63f1b1",
  "#ff9371",
  "#c3ef76",
  "#fb9cf3",
  "#75a6ff",
];
// Fewer cursors means fewer selections moving at once, so less layout work.
const slots = Array.from({ length: 16 }, (_, i) => palette[i % palette.length]);
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);
type Point = { x: number; y: number };
type Rect = Point & { w: number; h: number };
type Cursor = {
  id: number;
  color: string;
  arrow: SVGSVGElement;
  frame: HTMLDivElement;
  caret: HTMLDivElement;
  point: Point;
  from: Point;
  active: boolean;
  drag: boolean;
  onCanvas: boolean;
  rest?: { to: Point; start: number; from: Point };
};
type Edit = {
  el: HTMLElement;
  tool: Tool;
  hands: Cursor[];
  box: Rect;
  fixed: boolean;
  start: number;
  flight: number;
  duration: number;
  reverse: boolean;
  originY: number;
  restoreAt?: number;
  text?: ReturnType<typeof textRun>;
};
function move(node: SVGElement | HTMLElement, x: number, y: number) {
  node.style.transform = `translate3d(${x}px,${y}px,0)`;
}
function point(c: Cursor, x: number, y: number) {
  c.point = { x, y };
  if (!c.onCanvas) move(c.arrow, x, y);
}
function glide(c: Cursor, from: Point, to: Point, amount: number) {
  const t = ease(clamp(amount)),
    arc =
      Math.sin(t * Math.PI) * (0.06 + (c.id % 4) * 0.02) * (c.id % 2 ? 1 : -1);
  const dx = to.x - from.x,
    dy = to.y - from.y;
  point(c, from.x + t * dx - arc * dy, from.y + t * dy + arc * dx);
}
function outline(c: Cursor, b: Rect, dimensions: boolean, height: number) {
  const f = c.frame;
  if (f.hidden) f.hidden = false;
  move(f, b.x, b.y);
  f.style.width = b.w + "px";
  f.style.height = b.h + "px";
  if (dimensions && b.w > 72 && b.h > 20 && b.y + b.h < height - 20)
    f.dataset.size = Math.round(b.w) + " × " + Math.round(b.h);
  else delete f.dataset.size;
}
// Multiple hands hold different corners of the same live selection.
function corner(b: Rect, index: number): Point {
  return {
    x: b.x + (index === 0 || index === 3 ? b.w : 0),
    y: b.y + (index === 0 || index === 2 ? b.h : 0),
  };
}
function rectAt(b: Rect, s: number, center: boolean): Rect {
  const offset = center ? (1 - s) / 2 : 0;
  return {
    x: b.x + b.w * offset,
    y: b.y + b.h * offset,
    w: b.w * s,
    h: b.h * s,
  };
}
function measure(el: HTMLElement, tool: Tool) {
  let r = el.getBoundingClientRect();
  if (tool === "write") {
    const range = document.createRange();
    range.selectNodeContents(el);
    const glyphs = range.getBoundingClientRect();
    if (glyphs.width && glyphs.height && glyphs.width <= r.width + 8)
      r = glyphs;
  }
  if (el.matches(".sculpture canvas")) {
    // Use the visible part of the oversize WebGL surface, clear of its controls.
    const area = el.parentElement!.getBoundingClientRect();
    const size = Math.min(area.width, area.height * 0.88, r.width * 0.87);
    r = new DOMRect(
      area.left + (area.width - size) / 2,
      area.top + area.height * 0.43 - size / 2,
      size,
      size,
    );
  }
  if (el.matches(".orbit-grid")) {
    const left = Math.max(r.left + 10, 10);
    r = new DOMRect(
      left,
      r.top + 6,
      r.width - 20,
      Math.min(innerHeight - r.top - 18, r.height - 16),
    );
  }
  return r;
}

function mount(layer: HTMLDivElement) {
  const compact = matchMedia("(pointer: coarse), (max-width: 800px)").matches;
  // Phones skip the build animation: it costs too much on small CPUs.
  if (compact) return;
  // Read geometry once before moving any cursors. Reading scrollY after
  // resizing another selection forces synchronous layout in Chromium.
  let viewY = scrollY, viewH = innerHeight, viewW = innerWidth;
  let lastDraw = 0, lastScroll = 0, speed = 0;
  let checkEntries = false;
  const study = document.querySelector<HTMLElement>(".hero-stage")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const ink =
    typeof Highlight !== "undefined" && CSS.highlights
      ? new Highlight()
      : undefined;
  if (ink) CSS.highlights.set("pending-ink", ink);
  const nodes = Array.from(layer.children);
  const surface = compact ? selectionCanvas(layer) : undefined;
  const crew: Cursor[] = nodes.map((node, id) => {
    const angle = id * 2.39996;
    const initial = {
      x: viewW * 0.5 + Math.sin(angle) * (18 + id),
      y: viewH * 0.48 + Math.cos(angle) * (18 + id),
    };
    const arrow = node.querySelector<SVGSVGElement>(".crew-pointer")!;
    if (surface) arrow.style.display = "none";
    else move(arrow, initial.x, initial.y);
    return {
      id,
      color: slots[id],
      arrow,
      frame: node.querySelector<HTMLDivElement>(".crew-frame")!,
      caret: node.querySelector<HTMLDivElement>(".crew-caret")!,
      point: initial,
      from: initial,
      active: false,
      drag: false,
      onCanvas: !!surface,
    };
  });
  let enabled = false,
    opened = false,
    raf = 0,
    ascending = false,
    lastY = scrollY,
    turningPoint = scrollY,
    lastLift = 0,
    swipeTimer = 0,
    browsingUntil = 0;
  const edits = new Map<HTMLElement, Edit>();
  // Each layer is built once per page view, not again on every scroll past it.
  const built = new WeakSet<HTMLElement>();
  // While scrolling, only a few layers build at once. A layer that has been
  // on screen too long to start cleanly just stays as it is.
  const MAX_AT_ONCE = 5;
  const LATE_AFTER = 450;
  const seenAt = new Map<HTMLElement, number>();
  const waiting = new Set<HTMLElement>();
  const visible = new Set<HTMLElement>();
  const plans = new Map<HTMLElement, Layer>();
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  function dock(c: Cursor, now: number) {
    if (!surface) c.frame.hidden = c.caret.hidden = true;
    delete c.caret.dataset.undo;
    c.drag = false;
    if (!surface) delete c.arrow.dataset.drag;
    delete c.arrow.dataset.job;
    delete c.arrow.dataset.reverse;
    c.active = false;
    // Rest near the last edit. Avoid a second sweep across the page.
    // A few collaborators stay in the gutters between jobs.
    const parked = c.id % 6 === 0;
    const side = c.point.x > viewW * 0.5 ? 1 : -1;
    const gutter = Math.max(5, Math.min(48, (viewW - 1270) / 4));
    const x = side > 0 ? viewW - 16 : 4;
    const y = Math.min(
      viewH - 48,
      Math.max(75, c.point.y + ((c.id % 7) - 3) * 15),
    );
    c.rest = {
      from: c.point,
      to: parked
        ? {
            x: side > 0 ? viewW - gutter - 12 : gutter,
            y: viewH * (0.17 + c.id * 0.022),
          }
        : { x: c.point.x + (x - c.point.x) * 0.38, y },
      start: now + 135 + (c.id % 5) * 44,
    };
    c.arrow.toggleAttribute("data-parked", parked);
    c.arrow.dataset.rest = "";
  }
  function release(edit: Edit, now: number) {
    const { el } = edit;
    edit.text?.finish();
    delete el.dataset.staged;
    delete el.dataset.writing;
    delete el.dataset.fitting;
    el.style.removeProperty("--build-fraction");
    for (const c of edit.hands) dock(c, now);
    edits.delete(el);
    if (waiting.size) checkEntries = true;
  }
  function finish(scope?: Element) {
    const now = performance.now();
    for (const edit of edits.values())
      if (!scope || scope.contains(edit.el)) release(edit, now);
    if (enabled) schedule();
  }
  function assign(
    el: HTMLElement,
    plan: Layer,
    reverse: boolean,
    intro = false,
    order = 0,
    batch?: Array<() => void>,
  ) {
    if (edits.has(el) || !el.isConnected) return;
    const free = crew.filter((c) => !c.active);
    if (!free.length) return;
    let { tool } = plan;
    const r = measure(el, tool);
    const fixed = !!el.closest(".site-header,.agent-launch");
    if (
      !r.width ||
      !r.height ||
      r.bottom <= 0 ||
      r.top >= viewH ||
      r.left >= viewW ||
      r.right <= 0
    )
      return;

    const text = tool === "write" && ink ? textRun(el, ink, r) : undefined;
    if (tool === "write" && !text) tool = "place";
    const box = {
      x: r.left,
      y: r.top + (fixed ? 0 : viewY),
      w: r.width,
      h: r.height,
    };
    const count = Math.min(plan.handles, free.length);
    const hands: Cursor[] = [];
    for (let i = 0; i < count; i++) {
      const goal = corner({ ...box, y: r.top }, i);
      const distance = (c: Cursor) =>
        Math.hypot(goal.x - c.point.x, goal.y - c.point.y);
      const c = intro
        ? free[0]
        : free.reduce((a, b) => (distance(a) < distance(b) ? a : b));
      free.splice(free.indexOf(c), 1);
      c.active = true;
      c.rest = undefined;
      c.from = c.point;
      hands.push(c);
    }
    const id = hands[0].id;
    const delay = ((id * 83) % 210) + (intro ? 240 : 0) + (order % 4) * 35;
    const flight = (intro ? 535 : 300) + ((id * 29) % 155);
    const length = el.textContent?.trim().length || 0;
    const duration =
      plan.duration ||
      (tool === "write"
        ? Math.min(2070, 770 + length * 27)
        : 960 + ((id * 53) % 475));
    // Get to the target earlier on a swipe so there's time for the edit
    // itself while the target is still on screen. Never cancel on velocity.
    const now = performance.now();
    const pace = compact && !intro && now - lastScroll < 110
      ? clamp((speed - 0.25) / 1.2) : 0;
    const start = now + (reverse ? delay * 0.24 : delay) * (1 - pace * 0.9);
    // Complete all text and layout measurements before changing the DOM.
    const stage = () => {
      for (const c of hands) {
        delete c.arrow.dataset.parked;
        delete c.arrow.dataset.rest;
        delete c.arrow.dataset.idle;
        c.arrow.dataset.job = tool;
        c.arrow.toggleAttribute("data-reverse", reverse);
        if (surface) continue;
        delete c.frame.dataset.snap;
        c.frame.dataset.tool = tool;
        c.frame.toggleAttribute("data-reverse", reverse);
        c.frame.style.setProperty("--hand", c.color);
      }
      if (!reverse && tool !== "frame" && tool !== "guide")
        el.dataset.staged = tool;
    };
    if (batch) batch.push(stage);
    else stage();
    edits.set(el, {
      el,
      hands,
      box,
      tool,
      start,
      originY: viewY,
      flight: (reverse ? 165 + (id % 5) * 16 : flight) * (1 - pace * 0.65),
      duration: duration * (1 - pace * 0.64),
      reverse,
      fixed,
      text,
    });
    schedule();
  }

  // Keep the cursor attached to its layer during a lift. Let it retrace the
  // edit when scrolling settles, even if the last wheel event was a jump.
  function rewindProgress(edit: Edit, now: number) {
    const elapsed = now - edit.start - edit.flight;
    const travel = clamp((edit.originY - viewY) / (viewH * 0.44));
    const pull = clamp(elapsed / 440 + travel * clamp(elapsed / 195) * 0.55);
    if (pull < 1 && edit.restoreAt === undefined) return 0.45 * pull;
    if (edit.restoreAt === undefined) {
      if (ascending && now - lastLift < 115 && elapsed < 920) return 0.45;
      edit.restoreAt = now;
    }
    return 0.45 + 0.55 * clamp((now - edit.restoreAt) / 620);
  }

  function render(edit: Edit, now: number) {
    const { el, hands, start, flight, duration, reverse, text, tool } = edit;
    const lead = hands[0],
      age = now - start;
    const b = { ...edit.box, y: edit.box.y - (edit.fixed ? 0 : viewY) };
    if (!el.isConnected || b.y + b.h < (edit.fixed ? 0 : 54) || b.y >= viewH) {
      release(edit, now);
      return;
    }
    const center = hands.length > 1;
    if (age < 0) return;
    if (age < flight) {
      const letter = reverse ? text?.end : text?.start;
      const initial = rectAt(b, reverse ? 1 : center ? 0.14 : 0, center);
      hands.forEach((hand, i) => {
        const to = letter
          ? { x: b.x + letter.x, y: b.y + letter.y + letter.h * 0.82 }
          : corner(initial, i);
        glide(hand, hand.from, to, age / flight);
      });
      return;
    }
    const p = reverse ? rewindProgress(edit, now) : clamp((age - flight) / duration);
    if (text) {
      if (!el.hasAttribute("data-writing")) {
        delete el.dataset.staged;
        el.dataset.writing = "";
      }
      const tip = text.paint(p, reverse);
      if (!tip) {
        release(edit, now);
        return;
      }
      const x = b.x + tip.x,
        y = b.y + tip.y;
      const undo = reverse && p < 0.5 && el.matches("h1,h2");
      if (surface) {
        surface.frame(tool, reverse, b.x - 2, b.y - 2, b.w + 4, b.h + 4, lead.color, false);
        surface.caret(x, y + tip.h * 0.09, tip.h * 0.81, lead.color, undo);
      } else {
        if (lead.caret.hidden) lead.caret.hidden = false;
        lead.caret.style.height = tip.h * 0.81 + "px";
        lead.caret.style.background = lead.color;
        lead.caret.toggleAttribute("data-undo", undo);
        move(lead.caret, x, y + tip.h * 0.09);
        outline(lead, { x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4 }, false, viewH);
      }
      point(lead, x + 3, y + tip.h * 0.88);
    } else {
      // On the way back, take the layer down to its construction lines,
      // then pull its handles back to the final measured size.
      const rewind = ease(clamp(p / 0.42)) - ease(clamp((p - 0.51) / 0.46));
      const grow = ease(clamp(p / 0.83));
      const s = reverse
        ? 1 - rewind * (tool === "frame" ? 0.26 : 0.22)
        : center
          ? 0.14 + 0.86 * grow
          : grow;
      const area = rectAt(b, s, center || reverse);
      if (tool === "guide") {
        area.x = b.x;
        area.y = b.y;
        area.h = 1;
        area.w = b.w * (reverse ? 1 - rewind : grow);
      }
      const dimensions =
        tool === "fit" ||
        tool === "frame" ||
        el.matches(".orbit-actions a,.closing-mail,.archive-tools > *");
      if (surface) {
        surface.frame(tool, reverse, area.x, area.y, area.w, area.h, lead.color, dimensions && s > .97);
      } else {
        outline(lead, area, dimensions, viewH);
        if (reverse && tool === "frame") {
          lead.frame.style.setProperty("--guide-x", (area.x - b.x) + "px");
          lead.frame.style.setProperty("--guide-y", (area.y - b.y) + "px");
        }
        lead.frame.toggleAttribute("data-snap", s > 0.97 && dimensions);
        lead.frame.style.setProperty("--draft", String(reverse ? rewind : 1 - grow));
      }
      for (let i = 0; i < hands.length; i++) {
        const dest = corner(area, i);
        hands[i].drag = reverse ? p > 0.51 && p < 0.81 : p < 0.38;
        if (!surface) hands[i].arrow.toggleAttribute("data-drag", hands[i].drag);
        point(hands[i], dest.x, dest.y);
      }
      if (tool === "fit" || tool === "place") {
        if (!el.dataset.fitting) {
          delete el.dataset.staged;
          el.dataset.fitting = center || reverse ? "center" : "corner";
        }
        el.style.setProperty("--build-fraction", String(s));
      }
    }
    if (p >= 1) release(edit, now);
  }

  function draw(now: number) {
    raf = 0;
    if (compact && now - lastDraw < 31) { schedule(); return; }
    lastDraw = now;
    viewY = scrollY;
    viewH = innerHeight;
    if (checkEntries) {
      checkEntries = false;
      enter();
    }
    surface?.clear();
    for (const edit of edits.values()) render(edit, now);
    let resting = false;
    for (const hand of crew) {
      if (!hand.rest) continue;
      const { from, to, start } = hand.rest;
      const t = (now - start) / 690;
      if (t >= 0) glide(hand, from, to, t);
      if (t >= 1) {
        hand.rest = undefined;
        hand.arrow.dataset.idle = "";
      } else resting = true;
    }
    if (surface) {
      for (const hand of crew) {
        const alpha = hand.active ? 1 : hand.rest
          ? 0.68 * clamp((hand.rest.start + 690 - now) / 340) : 0;
        const opacity = hand.arrow.hasAttribute("data-parked") ? Math.max(0.28, alpha) : alpha;
        if (opacity) surface.pointer(hand.point.x, hand.point.y, hand.color, hand.drag, opacity);
      }
      surface.end();
    }
    if (edits.size || resting || checkEntries) schedule();
  }

  function runOpening() {
    finish();
    viewY = scrollY;
    const batch: Array<() => void> = [];
    crew.forEach((hand, i) => {
      const angle = i * 2.39996;
      const radius = 13 + i * (viewW < 650 ? 1.2 : 1.9);
      point(
        hand,
        viewW * 0.5 + Math.sin(angle) * radius,
        viewH * 0.47 + Math.cos(angle) * radius,
      );
    });
    for (const plan of opening)
      document.querySelectorAll<HTMLElement>(plan.selector).forEach((el, i) => {
        built.add(el);
        assign(el, plan, false, true, i, batch);
      });
    for (const stage of batch) stage();
  }

  // One observer for all visible layers. Browser clipping excludes off-screen
  // carousel slides. A real viewport exit re-arms a layer for the return trip.
  function enter() {
    if (!enabled || !waiting.size) return;
    const batch: Array<() => void> = [];
    let order = 0;
    for (const el of waiting) {
      const plan = plans.get(el);
      if (!el.isConnected || !plan) {
        waiting.delete(el);
        continue;
      }
      if (edits.has(el) || built.has(el)) {
        waiting.delete(el);
        continue;
      }
      if (!crew.some(c => !c.active) || edits.size >= MAX_AT_ONCE) break;
      if (performance.now() - (seenAt.get(el) ?? performance.now()) > LATE_AFTER) {
        waiting.delete(el);
        built.add(el);
        observer.unobserve(el);
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.top >= viewH - 6 || r.bottom <= 62) continue;
      // Start as the leading edge clears the sticky header. Waiting for the
      // whole card used to drop tall previews and partial upward scrolls.
      if (ascending && r.bottom < 62 + Math.min(60, r.height * 0.45)) continue;
      waiting.delete(el);
      built.add(el);
      observer.unobserve(el);
      // On short screens the bottom of the hero can enter after the intro.
      if (el.closest(".orbit") && !ascending && viewY < 1) continue;
      if (el.closest("dialog") || el.contains(document.activeElement)) continue;
      if (el.closest(".preview-track") && performance.now() < browsingUntil)
        continue;
      if (
        el.closest(".preview-row") &&
        document.activeElement?.closest(".filters,.archive-tools")
      )
        continue;
      assign(el, plan, ascending, false, order++, batch);
    }
    for (const stage of batch) stage();
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!enabled) return;
      for (const { target, isIntersecting } of entries) {
        const el = target as HTMLElement;
        if (isIntersecting) {
          visible.add(el);
          waiting.add(el);
          seenAt.set(el, performance.now());
        } else {
          visible.delete(el);
          waiting.delete(el);
          seenAt.delete(el);
        }
      }
      checkEntries = true;
      schedule();
    },
    { rootMargin: "-54px 0px 0px" },
  );
  function register(root: Element | Document) {
    for (const plan of root === document ? [...opening, ...sections] : sections)
      root.querySelectorAll<HTMLElement>(plan.selector).forEach((el) => {
        if (plans.has(el) || built.has(el) || el.closest("dialog,.site-header,.agent-launch,.specialties")) return;
        plans.set(el, plan);
        observer.observe(el);
      });
  }
  function sync() {
    const play = !motion.matches && study.dataset.playing === "true";
    if (play === enabled) return;
    enabled = play;
    if (!play) {
      finish();
      observer.disconnect();
      waiting.clear();
      visible.clear();
      plans.clear();
      cancelAnimationFrame(raf);
      raf = 0;
      for (const c of crew) {
        c.rest = undefined;
        delete c.arrow.dataset.parked;
        c.arrow.dataset.idle = "";
      }
      surface?.clear();
      delete layer.dataset.ready;
      return;
    }
    layer.dataset.ready = "true";
    layer.dataset.started = "true";
    if (!opened && scrollY < 50 && (!location.hash || location.hash === "#top"))
      runOpening();
    opened = true;
    lastY = turningPoint = scrollY;
    ascending = false;
    register(document);
  }
  function replay() {
    if (!enabled) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    ascending = false;
    lastY = turningPoint = 0;
    runOpening();
  }
  function scroll() {
    if (!enabled) return;
    const y = Math.max(0, scrollY);
    const delta = y - lastY;
    if (!delta) return;
    lastY = y;
    const now = performance.now();
    speed = Math.abs(delta) / Math.max(12, Math.min(65, now - lastScroll));
    lastScroll = now;
    if (delta < 0) lastLift = now;
    const turn = ascending ? y - turningPoint > 26 : turningPoint - y > 22 || y === 0;
    if (turn) {
      ascending = !ascending;
      turningPoint = y;
      // The observer only reports boundary crossings. Recruit the visible
      // layers on a mid-section reversal, including a partial swipe back.
      if (ascending) {
        finish();
        for (const el of visible) waiting.add(el);
      }
    }
    turningPoint = ascending ? Math.min(turningPoint, y) : Math.max(turningPoint, y);
    // render() retires each job when its own target leaves the viewport.
    // Coalesce scroll and observer events into a single measurement pass.
    checkEntries = true;
    schedule();
  }
  function interact(e: Event) {
    if (!enabled || !(e.target instanceof Element)) return;
    // A touch starts a scroll just as often as a tap. Finish only the
    // actual control being activated, never the whole enclosing section.
    if (e instanceof PointerEvent && e.type === "pointerdown" && e.pointerType === "touch") return;
    const control = e.target.closest("a,button,select,summary,input,textarea,canvas,[tabindex]");
    if (!control || control.matches("main")) return;
    for (const edit of edits.values()) {
      if (control.contains(edit.el) || edit.el.contains(control)) release(edit, performance.now());
    }
    for (const el of waiting) if (control.contains(el) || el.contains(control)) waiting.delete(el);
  }
  function browse(event: Event) {
    const track = event.target;
    if (
      !enabled ||
      !(track instanceof HTMLElement) ||
      !track.matches(".preview-track")
    )
      return;
    browsingUntil = performance.now() + 350;
    finish(track);
    clearTimeout(swipeTimer);
    swipeTimer = window.setTimeout(() => {
      if (
        !enabled ||
        !track.isConnected ||
        document.querySelector("dialog[open]")
      )
        return;
      const bounds = track.getBoundingClientRect();
      const guide: Layer = {
        selector: "",
        tool: "frame",
        handles: 2,
        duration: 620,
      };
      for (const child of track.children) {
        const r = child.getBoundingClientRect();
        if (r.left < bounds.left - 2 || r.right > bounds.right + 2) continue;
        assign(child as HTMLElement, guide, false);
      }
    }, 155);
  }
  const archive = document.querySelector("#projects .cut-stage");
  const replacement = new MutationObserver(() => {
    if (!enabled || !archive) return;
    for (const el of plans.keys())
      if (!el.isConnected) {
        const pending = edits.get(el);
        if (pending) release(pending, performance.now());
        plans.delete(el);
        observer.unobserve(el);
        visible.delete(el);
        waiting.delete(el);
      }
    register(archive);
  });
  if (archive) replacement.observe(archive, { childList: true });
  const monitor = new MutationObserver(sync);
  monitor.observe(study, {
    attributes: true,
    attributeFilter: ["data-playing"],
  });
  let width = innerWidth;
  function resize() {
    viewH = innerHeight;
    viewW = innerWidth;
    surface?.resize(viewW, viewH);
    if (width !== viewW || !compact) finish();
    width = viewW;
  }
  const button = study.querySelector(".replay-build");
  button?.addEventListener("click", replay);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("scroll", browse, true);
  document.addEventListener("pointerdown", interact);
  document.addEventListener("click", interact, true);
  document.addEventListener("focusin", interact);
  motion.addEventListener("change", sync);
  sync();
  return () => {
    enabled = false;
    finish();
    cancelAnimationFrame(raf);
    clearTimeout(swipeTimer);
    observer.disconnect();
    monitor.disconnect();
    replacement.disconnect();
    button?.removeEventListener("click", replay);
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", scroll);
    document.removeEventListener("scroll", browse, true);
    document.removeEventListener("pointerdown", interact);
    document.removeEventListener("click", interact, true);
    document.removeEventListener("focusin", interact);
    motion.removeEventListener("change", sync);
    surface?.remove();
    for (const c of crew) c.arrow.style.removeProperty("display");
    delete layer.dataset.started;
    delete layer.dataset.ready;
    if (ink) CSS.highlights.delete("pending-ink");
  };
}

export function CursorCrew() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => mount(ref.current!), []);
  return (
    <div className="cursor-crew" ref={ref} aria-hidden="true">
      {slots.map((c, i) => (
        <div key={i}>
          <div className="crew-frame" hidden>
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="crew-caret" hidden />
          <svg
            className="crew-pointer"
            data-idle=""
            viewBox="0 0 18 21"
            overflow="visible"
          >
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
