"use client";
import { useRef, useState } from "react";
import Link from "next/link";
type Point = [number, number, number];
const stops: Array<{ title: string; object: string; at: Point; copy: string; href: string; action: string }> = [
  {
    title: "Project library",
    object: "Monitor",
    at: [-1, 3.5, -0.95],
    copy: "Spin through ten builds, watch a product film or inspect a case study.",
    href: "/os",
    action: "Open Muzammil OS",
  },
  {
    title: "Interactive lab",
    object: "Laptop",
    at: [2.5, 1.95, 0.28],
    copy: "Run a restaurant shift, price a repair or reconcile a distributor’s sales.",
    href: "/lab",
    action: "Try the demos",
  },
  {
    title: "Project comparison",
    object: "Notebook",
    at: [-3.5, 1, 1.4],
    copy: "Choose two projects and compare their engineering decisions or the problems they solve.",
    href: "/compare",
    action: "Compare projects",
  },
  {
    title: "GitHub activity",
    object: "Display",
    at: [-4, 2.15, -0.7],
    copy: "Inspect daily contributions, find the busiest day and open the public profile.",
    href: "/about#activity",
    action: "Explore activity",
  },
];
export default function Desk() {
  const [turn, rotate] = useState(19),
    [index, choose] = useState(0),
    [zoom, setZoom] = useState(false);
  const drag = useRef<[number, number] | null>(null);
  const active = stops[index];
  // Project world coordinates onto an orthographic camera, with a constrained yaw.
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  function project([x, y, z]: Point) {
    return [500 + 76 * (x * c + z * s), 337 + 76 * ((z * c - x * s) * 0.46 - y * 0.888)];
  }
  const face = (points: Point[], fill: string, stroke = "none") => (
    <polygon
      points={points.map((p) => project(p).join(",")).join(" ")}
      fill={fill}
      stroke={stroke}
      strokeWidth=".9"
      strokeLinejoin="round"
    />
  );
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    top: string,
    front = "#262640",
    side = "#171731",
  ) {
    const l = x - w / 2,
      r = x + w / 2,
      n = z + d / 2,
      f = z - d / 2,
      t = y + h,
      k = turn > 0 ? l : r;
    return (
      <g>
        {face(
          [
            [k, y, n],
            [k, y, f],
            [k, t, f],
            [k, t, n],
          ],
          side,
        )}
        {face(
          [
            [l, y, n],
            [r, y, n],
            [r, t, n],
            [l, t, n],
          ],
          front,
        )}
        {face(
          [
            [l, t, n],
            [r, t, n],
            [r, t, f],
            [l, t, f],
          ],
          top,
          "#c9cfff20",
        )}
      </g>
    );
  }
  function panel(x: number, y: number, z: number, w: number, h: number, color: string) {
    return face(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + h, z],
        [x, y + h, z],
      ],
      color,
    );
  }
  const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
  function monitor(x: number, y: number, z: number, w: number, h: number, kind: number) {
    return (
      <g>
        {block(x, y, z, w, h, 0.15, "#aba2d9", "#2c2744")}
        {panel(x - w * 0.484, y + 0.075, z + 0.08, w * 0.968, h - 0.15, "url(#glass)")}
        <g
          transform={`matrix(${c * 76 * w} ${-s * 35 * w} 0 ${67.5 * h} ${project([x - w / 2, y + h, z + 0.1]).join(" ")})`}
        >
          {kind === 0 ? (
            <>
              <rect x=".035" y=".045" width=".93" height=".09" rx=".01" fill="#584379" />
              {[0, 1, 2].map((i) => (
                <ellipse
                  key={i}
                  cx={0.065 + i * 0.026}
                  cy=".09"
                  rx=".007"
                  ry=".012"
                  fill={["#fa829d", "#ffd289", "#7ff9cf"][i]}
                />
              ))}
              <text
                x=".09"
                y=".41"
                fill="#fff"
                fontSize=".095"
                fontWeight="700"
                transform="scale(1 1.5)"
              >
                Muzammil OS
              </text>
              <text x=".1" y=".75" fill="#a3ffea" fontSize=".045" fontFamily="monospace">
                OPEN LIBRARY / 01
              </text>
              {seq(16).map((i) => (
                <ellipse
                  key={i}
                  cx=".77"
                  cy=".39"
                  rx=".128"
                  ry=".11"
                  transform={`rotate(${i * 11} .77 .39)`}
                  stroke="#bb9bff"
                  opacity=".75"
                  strokeWidth=".003"
                  fill="none"
                />
              ))}
            </>
          ) : kind === 1 ? (
            seq(10).map((i) => (
              <rect
                key={i}
                x={0.075 + (i % 3) * 0.054}
                y={0.13 + i * 0.073}
                rx=".013"
                width={0.26 + ((i * 7) % 4) * 0.11}
                height=".032"
                fill={["#c2abff", "#7ceac7", "#ff9d96", "#8bafff"][i % 4]}
              />
            ))
          ) : (
            seq(48).map((i) => (
              <rect
                key={i}
                x={0.075 + (i % 8) * 0.108}
                y={0.12 + Math.floor(i / 8) * 0.13}
                rx=".01"
                width=".083"
                height=".095"
                fill={["#27484d", "#6ae5b5", "#193940", "#357973", "#9df7bf"][((i * i) % 7) % 5]}
              />
            ))
          )}
        </g>
      </g>
    );
  }
  const [tx, ty] = project(active.at);
  const view = zoom
    ? `${Math.min(460, Math.max(0, tx - 270))} ${Math.min(240, Math.max(0, ty - 175))} 540 330`
    : "0 0 1000 580";
  function end() {
    drag.current = null;
  }
  return (
    <main className="room">
      <div className="room-heading">
        <div>
          <small>MUZAMMIL KHALID / STUDIO</small>
          <h1>After hours.</h1>
        </div>
        <Link href="/os">Project library →</Link>
      </div>
      <div className="desk">
        <svg
          viewBox={view}
          role="group"
          aria-label="Rotatable developer desk"
          onPointerDown={(e) => {
            if ((e.target as Element).closest("a")) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = [e.clientX, turn];
          }}
          onPointerMove={(e) => {
            if (drag.current)
              rotate(
                Math.round(
                  Math.max(-38, Math.min(38, drag.current[1] + (e.clientX - drag.current[0]) * 0.2)),
                ),
              );
          }}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <defs>
            <linearGradient id="deskedge">
              <stop stopColor="#6958aa" />
              <stop offset=".52" stopColor="#25203e" />
              <stop offset="1" stopColor="#648094" />
            </linearGradient>
            <linearGradient id="desktop" x2=".85" y2=".85">
              <stop stopColor="#413c79" />
              <stop offset=".42" stopColor="#2e2754" />
              <stop offset="1" stopColor="#565984" />
            </linearGradient>
            <linearGradient id="glass" x2=".9" y2=".6">
              <stop stopColor="#352465" />
              <stop offset="1" stopColor="#10162a" />
            </linearGradient>
            <radialGradient id="glow">
              <stop stopColor="#9883ff" stopOpacity=".48" />
              <stop offset="1" stopColor="#7c70fc" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="500" cy="315" rx="490" ry="263" fill="url(#glow)" />
          {[-4.35, 4.35].map((x) => (
            <g key={x}>
              {block(x, -1.68, 0, 0.43, 0.1, 3.5, "#484071")}
              {block(x, -1.58, 0, 0.32, 1.44, 0.46, "#524178", "url(#deskedge)")}
            </g>
          ))}
          {block(0, -0.26, 0, 10.4, 0.25, 5, "url(#desktop)", "url(#deskedge)")}
          {block(0, -0.07, 0, 10.4, 0.036, 5, "#a487f0", "#b493ff", "#8b73ff")}
          {block(-0.3, 0, 1.2, 5.1, 0.03, 2, "#191b38")}
          {block(-1, 0, -1.1, 1.7, 0.09, 1, "#8279ba")}
          {block(-1, 0.06, -1.13, 0.35, 1.4, 0.26, "#413862", "#766fa6")}
          {monitor(-1, 0.85, -1.08, 4.45, 2.48, 0)}
          {block(-4, 0, -0.8, 1.1, 0.12, 0.65, "#746597")}
          {block(-4, 0.08, -0.8, 0.19, 1, 0.19, "#8075ad")}
          {monitor(-4, 0.56, -0.8, 1.22, 1.42, 2)}
          {block(4.02, 0, -1.3, 0.86, 0.86, 0.86, "#d8c5ff", "#a591cb", "#605795")}
          {seq(16).map((i) => {
            const angle = i * 2.4,
              dx = Math.sin(angle),
              dz = Math.cos(angle);
            return (
              <g key={i}>
                {face(
                  [
                    [4, 0.82, -1.3],
                    [4 + dx * 0.38 - 0.18, 1.35, -1.3 + dz * 0.4],
                    [4 + dx * 0.76, 1.65 + (i % 4) * 0.21, -1.3 + dz * 0.65],
                    [4 + dx * 0.38 + 0.16, 1.4, -1.3 + dz * 0.4],
                  ],
                  ["#39b596", "#50d5ba", "#217f79", "#77ebbb"][i % 4],
                )}
              </g>
            );
          })}
          {block(2.5, 0, 0.91, 2.35, 0.09, 1.48, "#9695c0", "#5b5a7b")}
          {monitor(2.5, 0.09, 0.18, 2.35, 1.57, 1)}
          {block(2.5, 0.095, 0.79, 2, 0.014, 0.75, "#1f2139")}
          {block(2.5, 0.095, 1.36, 0.85, 0.01, 0.3, "#7b79a3")}
          {block(-1, 0.03, 1.25, 3.02, 0.1, 1.12, "#4c486b")}
          {seq(5).map((row) => (
            <g key={row}>
              {seq(14).map((i) => (
                <g key={i}>
                  {block(
                    -2.34 + i * 0.206,
                    0.13,
                    0.85 + row * 0.2,
                    0.176,
                    0.068,
                    0.16,
                    i === 0 || i === 13 ? "#b09aff" : row === 4 ? "#98a9dd" : "#e1dffe",
                    "#706796",
                  )}
                </g>
              ))}
            </g>
          ))}
          {block(0.96, 0.03, 1.27, 0.46, 0.21, 0.69, "#ddd7ff", "#9c96c2")}
          {block(-3.89, 0, 1.33, 1.37, 0.17, 1.6, "#eedac3", "#80718a")}
          {block(-3.89, 0.17, 1.33, 1.4, 0.04, 1.64, "#f2ac8d")}
          {block(-4.38, 0.21, 1.33, 0.08, 0.01, 1.64, "#a05d67")}
          {stops.map(({ at, title }, i) => {
            const [x, y] = project(at);
            return (
              <a
                key={title}
                href="#station"
                aria-label={"Inspect " + title}
                onClick={(e) => {
                  e.preventDefault();
                  choose(i);
                }}
              >
                <g transform={`translate(${x} ${y})`}>
                  <circle r="35" fill="transparent" />
                  <circle
                    r="24"
                    stroke="#fff"
                    strokeWidth="2"
                    fill={i === index ? "#bcffe9" : "#14132d"}
                  />
                  <text
                    textAnchor="middle"
                    y="8"
                    fill={i === index ? "#14132d" : "white"}
                    fontSize="23"
                    fontWeight="700"
                  >
                    {i + 1}
                  </text>
                </g>
              </a>
            );
          })}
        </svg>
        <div className="angle">
          <button
            onClick={() => {
              rotate(19);
              setZoom(false);
            }}
          >
            Reset
          </button>
          <label>
            Rotate
            <input
              type="range"
              min="-38"
              max="38"
              value={turn}
              onChange={(e) => rotate(+e.target.value)}
            />
          </label>
          <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            {zoom ? "Zoom out" : "Zoom in"}
          </button>
        </div>
      </div>
      <div className="station" id="station">
        <div className="stations">
          {stops.map((stop, i) => (
            <button key={stop.title} aria-pressed={i === index} onClick={() => choose(i)}>
              {i + 1} · {stop.object}
            </button>
          ))}
        </div>
        <div key={active.href} aria-live="polite">
          <h2>{active.title}</h2>
          <p>{active.copy}</p>
          <Link prefetch={false} href={active.href}>
            {active.action} →
          </Link>
        </div>
      </div>
    </main>
  );
}
