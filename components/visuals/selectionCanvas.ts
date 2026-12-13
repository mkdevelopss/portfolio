import type { Tool } from "./buildTargets";

// Draw all mobile selection chrome on one surface. Resizing dozens of DOM
// rectangles and their corner handles would trigger layout on every tick.
export function selectionCanvas(layer: HTMLElement) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const arrow = new Path2D("M0 0L16 11.6L8.7 12.8L5.3 18.5Z");
  const cross = new Path2D("M-7 0H7M0 -7V7");
  layer.append(canvas);
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  const scale = Math.min(devicePixelRatio, 1.5);
  const resize = (width: number, height: number) => {
    // Android's URL bar changes the visible height throughout a gesture.
    // Leave room for it to collapse without reallocating the bitmap.
    height = Math.max(height, Math.min(height + 170, screen.height));
    if (canvas.width === Math.round(width * scale) && canvas.height === Math.round(height * scale)) return;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.font = "bold 9px monospace";
  };
  resize(innerWidth, innerHeight);
  return {
    resize,
    clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); },
    remove() { canvas.remove(); },
    pointer(x: number, y: number, color: string, drag: boolean, opacity: number) {
      const size = scale * 0.72;
      ctx.setTransform(size, 0, 0, size, x * scale, y * scale);
      ctx.globalAlpha = opacity;
      ctx.lineWidth = drag ? 2.3 : 1.1;
      ctx.strokeStyle = drag ? color : "white";
      if (!drag) {
        ctx.fillStyle = color;
        ctx.fill(arrow);
      }
      ctx.stroke(drag ? cross : arrow);
    },
    end() {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1;
    },
    frame(tool: Tool, reverse: boolean, x: number, y: number, w: number, h: number,
          color: string, snap: boolean) {
      if (tool === "guide") {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, 1);
        return;
      }
      ctx.strokeStyle = reverse ? "#ab9bffb0" : tool === "write" ? "#45bcff88" : "#54bcffcf";
      if (reverse && tool !== "write") {
        ctx.fillStyle = "#498fc21f";
        ctx.fillRect(x, y, w, h);
      }
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = "white";
      for (let i = 0; i < 4; i++) {
        const left = x + (i % 2 ? w : 0) - 2;
        const top = y + (i < 2 ? 0 : h) - 2;
        ctx.fillRect(left, top, 4, 4);
        ctx.strokeRect(left, top, 4, 4);
      }
      if (snap && w > 72 && h > 20) {
        const label = (reverse ? "↶ " : "") + Math.round(w) + " × " + Math.round(h);
        const width = 6 * label.length + 6;
        const left = x + (w - width) / 2;
        ctx.fillStyle = reverse ? "#5148c6" : "#0785cd";
        ctx.fillRect(left, y + h + 3, width, 13);
        ctx.fillStyle = "white";
        ctx.fillText(label, left + 4, y + h + 13);
      }
    },
    caret(x: number, y: number, height: number, color: string, undo: boolean) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 2, height);
      if (undo) {
        ctx.fillStyle = "#5148c6";
        ctx.fillRect(x + 6, y + height, 21, 16);
        ctx.fillStyle = "white";
        ctx.fillText("⌫", x + 11, y + height + 11);
      }
    },
  };
}
