// A text range preserves live links, wrapping, screen-reader text and search.
// Cache insertion points before painting so many writers can share a frame.
const segmenter =
  typeof Intl.Segmenter !== "undefined"
    ? new Intl.Segmenter("en", { granularity: "grapheme" })
    : null;
export function textRun(el: HTMLElement, ink: Highlight, origin: DOMRect) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const tip = document.createRange();
  const letters: {
    node: Text;
    offset: number;
    time: number;
    x: number;
    y: number;
    h: number;
  }[] = [];
  let clock = 0,
    boundary = 0;
  function push(node: Text, offset: number) {
    tip.setStart(node, offset);
    tip.collapse(true);
    const r = tip.getBoundingClientRect();
    letters.push({
      node,
      offset,
      time: clock,
      x: r.left - origin.left,
      y: r.top - origin.top,
      h: r.height,
    });
  }
  let node;
  while ((node = walker.nextNode())) {
    const text = node as Text;
    if (!text.length || text.parentElement?.closest(".sr-only")) continue;
    if (!letters.length) push(text, 0);
    else {
      boundary = letters.length - 1;
      clock += 0.7;
    }
    const segments = segmenter
      ? segmenter.segment(text.data)
      : Array.from(text.data, (segment) => ({ segment }));
    let offset = 0;
    for (const { segment } of segments) {
      offset += segment.length;
      clock +=
        0.9 +
        0.26 * Math.sin(letters.length * 4.1) +
        (/[,.:]/.test(segment) ? 0.95 : segment === " " ? 0.36 : 0);
      if (segment === " ") boundary = letters.length;
      push(text, offset);
    }
  }
  const end = letters.length - 1;
  if (end < 1 || !letters[end].h) return;
  const cut = Math.max(1, end - 12, Math.min(boundary, end - 3));
  const tail = document.createRange();
  tail.selectNodeContents(el);
  let index = -1;
  return {
    start: letters[0],
    end: letters[end],
    paint(p: number, reverse: boolean) {
      let i = Math.max(index, 0);
      if (reverse) {
        const amount = Math.min(1, p / 0.39) - Math.max(0, (p - 0.53) / 0.47);
        i = end - Math.round((end - cut) * amount);
      } else while (i < end && letters[i + 1].time <= clock * p) i++;
      const letter = letters[i];
      // Rotating captions can change during an edit or a replay.
      if (!el.contains(letter.node) || letter.offset > letter.node.length) return;
      if (index !== i) {
        if (index < 0) ink.add(tail);
        tail.setStart(letter.node, letter.offset);
        index = i;
      }
      return letter;
    },
    finish() {
      ink.delete(tail);
    },
  };
}
