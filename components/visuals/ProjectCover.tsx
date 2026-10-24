import Image from "next/image";
import type { ReactNode } from "react";
import type { Project, VisualKey } from "@/data/types";

/*
  Cover artwork for each project. These are illustrations of what each project
  does, drawn in SVG and labelled as such. A real screenshot set on the project
  (`image`) always replaces the illustration.

  The artwork has its own dark palette on purpose: like a photo, it looks the
  same in light and dark themes.
*/

const c = {
  base: "#0b1018",
  panel: "#121a26",
  panel2: "#1a2433",
  line: "#2a384b",
  text: "#c9d3de",
  dim: "#6b7a8c",
  orange: "#ff7a3d",
  peach: "#ffb089",
  blue: "#4c7dff",
  teal: "#2dd4bf",
  green: "#22c55e",
  pink: "#f472b6",
};
const mono = "ui-monospace, 'JetBrains Mono Variable', Menlo, monospace";

interface CoverProps {
  project: Project;
  /** Keeps SVG ids unique when the same cover appears twice on a page. */
  idPrefix: string;
  priority?: boolean;
}

export function ProjectCover({ project, idPrefix, priority = false }: CoverProps) {
  if (project.image) {
    return (
      <div className="cover">
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          sizes="(max-width: 900px) 100vw, 640px"
          priority={priority}
        />
      </div>
    );
  }
  const id = `${idPrefix}-${project.slug}`;
  const art = arts[project.visual] ?? arts.generic;
  return (
    <div className="cover">
      <svg viewBox="0 0 640 400" role="img" aria-label={`Illustration for ${project.title}: ${art.alt}`}>
        <Backdrop id={id} hue={art.hue} />
        {art.draw(id)}
      </svg>
      <span className="cover-tag">Illustration</span>
    </div>
  );
}

function Backdrop({ id, hue }: { id: string; hue: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-glow`} cx="78%" cy="12%" r="75%">
          <stop offset="0%" stopColor={hue} stopOpacity="0.38" />
          <stop offset="60%" stopColor={hue} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-glow2`} cx="8%" cy="100%" r="60%">
          <stop offset="0%" stopColor={c.blue} stopOpacity="0.22" />
          <stop offset="70%" stopColor={c.blue} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="#ffffff" strokeOpacity="0.045" />
        </pattern>
        <linearGradient id={`${id}-accent`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c.orange} />
          <stop offset="100%" stopColor={c.peach} />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill={c.base} />
      <rect width="640" height="400" fill={`url(#${id}-grid)`} />
      <rect width="640" height="400" fill={`url(#${id}-glow)`} />
      <rect width="640" height="400" fill={`url(#${id}-glow2)`} />
    </>
  );
}

function Chip({ x, y, label, color = c.text, fill = c.panel2 }: { x: number; y: number; label: string; color?: string; fill?: string }) {
  const w = label.length * 7.4 + 24;
  return (
    <g>
      <rect x={x} y={y} width={w} height="26" rx="13" fill={fill} stroke={c.line} />
      <text x={x + w / 2} y={y + 17} textAnchor="middle" fill={color} fontFamily={mono} fontSize="12">
        {label}
      </text>
    </g>
  );
}

function Window({ x, y, w, h, title, children }: { x: number; y: number; w: number; h: number; title?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y + 10} width={w} height={h} rx="14" fill="#000" opacity="0.35" />
      <rect x={x} y={y} width={w} height={h} rx="14" fill={c.panel} stroke={c.line} />
      <path d={`M${x} ${y + 34}H${x + w}`} stroke={c.line} />
      <circle cx={x + 18} cy={y + 17} r="5" fill={c.orange} />
      <circle cx={x + 34} cy={y + 17} r="5" fill={c.line} />
      <circle cx={x + 50} cy={y + 17} r="5" fill={c.line} />
      {title ? (
        <text x={x + w / 2} y={y + 21} textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="11">
          {title}
        </text>
      ) : null}
      {children}
    </g>
  );
}

/** Deterministic pseudo-random numbers so the artwork is identical on server and client. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function CatFace({ x, y, size, fill, eye }: { x: number; y: number; size: number; fill: string; eye: string }) {
  const s = size;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${s * 0.12} ${s * 0.42}L${s * 0.2} 0L${s * 0.42} ${s * 0.22}H${s * 0.58}L${s * 0.8} 0L${s * 0.88} ${s * 0.42}`} fill={fill} />
      <ellipse cx={s / 2} cy={s * 0.58} rx={s * 0.42} ry={s * 0.36} fill={fill} />
      <ellipse cx={s * 0.34} cy={s * 0.54} rx={s * 0.06} ry={s * 0.08} fill={eye} />
      <ellipse cx={s * 0.66} cy={s * 0.54} rx={s * 0.06} ry={s * 0.08} fill={eye} />
      <path d={`M${s * 0.45} ${s * 0.68}L${s * 0.5} ${s * 0.73}L${s * 0.55} ${s * 0.68}`} fill="none" stroke={eye} strokeWidth={s * 0.025} strokeLinecap="round" />
    </g>
  );
}

const arts: Record<VisualKey, { hue: string; alt: string; draw: (id: string) => ReactNode }> = {
  "chat-app": {
    hue: c.orange,
    alt: "a chat app window with a conversation list, message bubbles and a send box, backed by FastAPI and SQLite",
    draw: (id) => (
      <>
        <Window x={70} y={46} w={500} h={300} title="groq-chatbot">
          <rect x={70} y={80} width={128} height={266} fill={c.base} opacity="0.5" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={84} y={96 + i * 34} width={100} height={22} rx="6" fill={i === 0 ? c.orange : c.panel2} opacity={i === 0 ? 0.22 : 1} />
          ))}
          <rect x={218} y={98} width={210} height={46} rx="12" fill={c.panel2} />
          <rect x={232} y={112} width={150} height={7} rx="3.5" fill={c.dim} />
          <rect x={232} y={126} width={110} height={7} rx="3.5" fill={c.dim} />
          <rect x={360} y={160} width={190} height={34} rx="12" fill={`url(#${id}-accent)`} />
          <rect x={376} y={174} width={130} height={7} rx="3.5" fill="#1a0d05" opacity="0.6" />
          <rect x={218} y={210} width={250} height={62} rx="12" fill={c.panel2} />
          <rect x={232} y={224} width={200} height={7} rx="3.5" fill={c.dim} />
          <rect x={232} y={238} width={170} height={7} rx="3.5" fill={c.dim} />
          <rect x={232} y={252} width={120} height={7} rx="3.5" fill={c.dim} />
          <rect x={218} y={296} width={336} height={34} rx="17" fill={c.base} stroke={c.line} />
          <rect x={236} y={310} width={120} height={6} rx="3" fill={c.line} />
          <circle cx={536} cy={313} r="12" fill={c.orange} />
          <path d="M531 313h10M537 308l5 5-5 5" stroke="#1a0d05" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Window>
        <Chip x={470} y={28} label="FastAPI" color={c.teal} />
        <Chip x={40} y={318} label="SQLite" color={c.peach} />
        <Chip x={520} y={360} label="Groq LLM" color={c.orange} />
      </>
    ),
  },
  multiscale: {
    hue: c.teal,
    alt: "convolutional layers drawn as stacked feature maps, drawing on five classic CNN families, ending in ten CIFAR-10 classes",
    draw: () => {
      const blocks = [
        { x: 120, h: 190, d: 16 },
        { x: 190, h: 160, d: 26 },
        { x: 262, h: 130, d: 36 },
        { x: 336, h: 100, d: 48 },
        { x: 414, h: 72, d: 60 },
      ];
      return (
        <>
          {["AlexNet", "VGG", "ResNet", "DenseNet", "EfficientNet"].map((n, i) => (
            <Chip key={n} x={34 + i * 116} y={26} label={n} color={i % 2 ? c.text : c.teal} />
          ))}
          {blocks.map((b, i) => {
            const top = 210 - b.h / 2;
            return (
              <g key={i}>
                <path d={`M${b.x} ${top}l${b.d} -${b.d * 0.6}v${b.h}l-${b.d} ${b.d * 0.6}z`} fill={c.teal} opacity={0.25 + i * 0.1} />
                <path d={`M${b.x} ${top}l${b.d} -${b.d * 0.6}h28l-${b.d} ${b.d * 0.6}z`} fill={c.teal} opacity={0.5} />
                <rect x={b.x - 28} y={top} width="28" height={b.h} fill={c.panel2} stroke={c.teal} strokeOpacity="0.7" />
              </g>
            );
          })}
          <path d="M106 112C 260 70, 380 70, 470 150" fill="none" stroke={c.orange} strokeWidth="2" strokeDasharray="5 6" />
          <text x="290" y="82" textAnchor="middle" fill={c.peach} fontFamily={mono} fontSize="11">skip connection</text>
          <path d="M486 210h40" stroke={c.dim} strokeWidth="2" />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={536 + (i % 2) * 34} y={136 + Math.floor(i / 2) * 30} width="26" height="22" rx="5"
              fill={[c.orange, c.teal, c.blue, c.pink, c.peach][i % 5]} opacity={0.35 + (i % 3) * 0.2} />
          ))}
          <text x="568" y="300" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="11">10 classes</text>
          <text x="300" y="362" textAnchor="middle" fill={c.text} fontFamily={mono} fontSize="13">SpanScaleNet · CIFAR-10</text>
        </>
      );
    },
  },
  gan: {
    hue: c.pink,
    alt: "random noise turned into a grid of stylised cat faces by a generator",
    draw: () => {
      const rand = seeded(42);
      const cells = Array.from({ length: 64 }, () => rand());
      const hues = ["#f6c08f", "#e8a46b", "#c9b8a6", "#f0d5b3", "#b98a63", "#e9c9a3"];
      return (
        <>
          <text x="96" y="74" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="12">noise z</text>
          {cells.map((v, i) => (
            <rect key={i} x={40 + (i % 8) * 14} y={90 + Math.floor(i / 8) * 14} width="13" height="13"
              fill={`rgb(${Math.round(60 + v * 160)},${Math.round(60 + v * 150)},${Math.round(80 + v * 150)})`} />
          ))}
          <path d="M176 146h46" stroke={c.dim} strokeWidth="2" />
          <path d="M226 106l70 22v38l-70 22z" fill={c.orange} />
          <text x="256" y="152" textAnchor="middle" fill="#1a0d05" fontFamily={mono} fontSize="16" fontWeight="700">G</text>
          <path d="M300 146h40" stroke={c.dim} strokeWidth="2" />
          <text x="476" y="62" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="12">generated</text>
          {hues.map((h, i) => (
            <g key={i}>
              <rect x={352 + (i % 3) * 84} y={76 + Math.floor(i / 3) * 96} width="76" height="88" rx="10" fill={c.panel} stroke={c.line} />
              <CatFace x={360 + (i % 3) * 84} y={86 + Math.floor(i / 3) * 96} size={60} fill={h} eye="#2a1c12" />
            </g>
          ))}
          <Chip x={40} y={330} label="GAN" color={c.text} />
          <Chip x={110} y={330} label="DCGAN" color={c.orange} />
          <text x="560" y="350" textAnchor="end" fill={c.dim} fontFamily={mono} fontSize="12">AFHQ cats · from scratch</text>
        </>
      );
    },
  },
  classifier: {
    hue: c.blue,
    alt: "an image of a cat with a detection box and three prediction bars: cat, dog and neither",
    draw: (id) => (
      <>
        <defs>
          <linearGradient id={`${id}-photo`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b3a52" />
            <stop offset="100%" stopColor="#151d2a" />
          </linearGradient>
        </defs>
        <rect x="50" y="52" width="290" height="296" rx="16" fill={`url(#${id}-photo)`} stroke={c.line} />
        <circle cx="270" cy="110" r="26" fill={c.peach} opacity="0.25" />
        <path d="M50 300l80-70 60 40 70-60 80 70v52a16 16 0 0 1-16 16H66a16 16 0 0 1-16-16z" fill="#0f1620" opacity="0.8" />
        <CatFace x={120} y={120} size={150} fill="#e8b07a" eye="#2a1c12" />
        <rect x="104" y="98" width="182" height="190" rx="8" fill="none" stroke={c.orange} strokeWidth="2.5" strokeDasharray="8 6" />
        <rect x="104" y="76" width="62" height="22" rx="5" fill={c.orange} />
        <text x="135" y="91" textAnchor="middle" fill="#1a0d05" fontFamily={mono} fontSize="12" fontWeight="700">cat</text>
        <text x="380" y="96" fill={c.dim} fontFamily={mono} fontSize="12">MobileNetV2 prediction</text>
        {[
          { l: "cat", w: 190, f: `url(#${id}-accent)` },
          { l: "dog", w: 46, f: c.line },
          { l: "neither", w: 24, f: c.line },
        ].map((b, i) => (
          <g key={b.l}>
            <text x="380" y={140 + i * 58} fill={c.text} fontFamily={mono} fontSize="13">{b.l}</text>
            <rect x="380" y={150 + i * 58} width="210" height="14" rx="7" fill={c.panel2} />
            <rect x="380" y={150 + i * 58} width={b.w} height="14" rx="7" fill={b.f} />
          </g>
        ))}
        <Chip x={380} y={318} label="out-of-distribution check" color={c.teal} />
      </>
    ),
  },
  pipeline: {
    hue: c.orange,
    alt: "documents are split and embedded into vectors, the closest ones are retrieved, and a grounded answer is written",
    draw: (id) => {
      const rand = seeded(7);
      const dots = Array.from({ length: 46 }, () => ({ x: 250 + rand() * 150, y: 110 + rand() * 180, r: 2 + rand() * 3 }));
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${50 + i * 14} ${100 + i * 14})`}>
              <rect width="120" height="156" rx="10" fill={c.panel2} stroke={c.line} />
              {[0, 1, 2, 3, 4, 5].map((j) => (
                <rect key={j} x="16" y={24 + j * 20} width={j % 3 === 2 ? 60 : 88} height="6" rx="3" fill={c.dim} opacity="0.6" />
              ))}
            </g>
          ))}
          <text x="114" y="320" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="12">PDFs and policies</text>
          <path d="M210 200h30" stroke={c.dim} strokeWidth="2" />
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 5 === 0 ? c.orange : c.blue} opacity={i % 5 === 0 ? 0.9 : 0.55} />
          ))}
          <circle cx="330" cy="190" r="42" fill="none" stroke={c.orange} strokeWidth="2" strokeDasharray="5 5" />
          <text x="325" y="320" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="12">ChromaDB vectors</text>
          <path d="M410 200h30" stroke={c.dim} strokeWidth="2" />
          <rect x="448" y="128" width="150" height="104" rx="14" fill={c.panel2} stroke={c.line} />
          <rect x="464" y="146" width="110" height="7" rx="3.5" fill={c.text} opacity="0.8" />
          <rect x="464" y="162" width="96" height="7" rx="3.5" fill={c.dim} />
          <rect x="464" y="178" width="118" height="7" rx="3.5" fill={c.dim} />
          <circle cx="576" cy="214" r="11" fill={`url(#${id}-accent)`} />
          <path d="M571 214l4 4 7-8" stroke="#1a0d05" strokeWidth="2" fill="none" strokeLinecap="round" />
          <Chip x={448} y={252} label="not in docs? says so" color={c.peach} />
          <text x="523" y="320" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="12">grounded answer</text>
        </>
      );
    },
  },
  "model-compare": {
    hue: c.blue,
    alt: "an imbalanced dataset balanced with SMOTE, then five classification models compared",
    draw: () => (
      <>
        <text x="60" y="70" fill={c.dim} fontFamily={mono} fontSize="12">class balance</text>
        <rect x="60" y="90" width="60" height="200" rx="8" fill={c.blue} opacity="0.75" />
        <rect x="132" y="262" width="60" height="28" rx="8" fill={c.orange} />
        <text x="90" y="312" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="11">no claim</text>
        <text x="162" y="312" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="11">claim</text>
        <path d="M214 190h40" stroke={c.dim} strokeWidth="2" />
        <Chip x={196} y={150} label="SMOTE" color={c.orange} />
        <rect x="276" y="90" width="60" height="200" rx="8" fill={c.blue} opacity="0.75" />
        <rect x="348" y="90" width="60" height="200" rx="8" fill={c.orange} opacity="0.85" />
        <text x="342" y="312" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="11">balanced</text>
        {["LogReg", "KNN", "Forest", "XGBoost", "LightGBM"].map((m, i) => (
          <g key={m}>
            <rect x="446" y={70 + i * 50} width="150" height="38" rx="10" fill={c.panel2} stroke={c.line} />
            <circle cx="466" cy={89 + i * 50} r="5" fill={i % 2 ? c.teal : c.peach} />
            <text x="482" y={94 + i * 50} fill={c.text} fontFamily={mono} fontSize="13">{m}</text>
          </g>
        ))}
        <text x="300" y="362" textAnchor="middle" fill={c.text} fontFamily={mono} fontSize="13">is_claim · EDA · 5 models</text>
      </>
    ),
  },
  matching: {
    hue: c.teal,
    alt: "two people with different skills matched by AI and joined in a live session",
    draw: (id) => (
      <>
        {[
          { x: 50, col: c.orange },
          { x: 420, col: c.teal },
        ].map((p, i) => (
          <g key={i}>
            <rect x={p.x} y="70" width="170" height="190" rx="16" fill={c.panel} stroke={c.line} />
            <circle cx={p.x + 85} cy="122" r="30" fill={p.col} opacity="0.85" />
            <rect x={p.x + 45} y="166" width="80" height="8" rx="4" fill={c.text} opacity="0.7" />
            <rect x={p.x + 24} y="190" width="58" height="22" rx="11" fill={c.panel2} stroke={c.line} />
            <rect x={p.x + 90} y="190" width="56" height="22" rx="11" fill={p.col} opacity="0.3" />
            <rect x={p.x + 24} y="220" width="70" height="22" rx="11" fill={c.panel2} stroke={c.line} />
          </g>
        ))}
        <path d="M222 165C 280 120, 360 120, 418 165" fill="none" stroke={c.orange} strokeWidth="2.5" strokeDasharray="6 6" />
        <path d="M418 190C 360 235, 280 235, 222 190" fill="none" stroke={c.teal} strokeWidth="2.5" strokeDasharray="6 6" />
        <circle cx="320" cy="178" r="28" fill={`url(#${id}-accent)`} />
        <path d="M320 162l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#1a0d05" />
        <text x="320" y="236" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="12">AI match</text>
        <rect x="190" y="282" width="260" height="88" rx="14" fill={c.panel2} stroke={c.line} />
        <rect x="204" y="296" width="112" height="60" rx="8" fill={c.orange} opacity="0.25" />
        <rect x="324" y="296" width="112" height="60" rx="8" fill={c.teal} opacity="0.25" />
        <circle cx="216" cy="306" r="4" fill={c.green} />
        <text x="226" y="310" fill={c.text} fontFamily={mono} fontSize="10">live</text>
      </>
    ),
  },
  "shared-memory": {
    hue: c.green,
    alt: "a terminal compiling and running a C chat program, next to processes sharing one memory segment",
    draw: () => (
      <>
        <Window x={36} y={50} w={360} h={300} title="bash">
          {[
            { t: "$ gcc chat.c -o chat -lpthread", col: c.text },
            { t: "$ ./chat", col: c.text },
            { t: "[shm] /chat_buffer mapped", col: c.green },
            { t: "[A] hello from process A", col: c.peach },
            { t: "[B] received, replying", col: c.teal },
            { t: "[sem] wait ... post", col: c.dim },
            { t: "[C] joined the room", col: c.peach },
            { t: "$ _", col: c.text },
          ].map((l, i) => (
            <text key={i} x="56" y={110 + i * 28} fill={l.col} fontFamily={mono} fontSize="13">{l.t}</text>
          ))}
        </Window>
        {["A", "B", "C"].map((p, i) => (
          <g key={p}>
            <rect x="430" y={78 + i * 92} width="64" height="56" rx="10" fill={c.panel2} stroke={c.line} />
            <text x="462" y={111 + i * 92} textAnchor="middle" fill={c.text} fontFamily={mono} fontSize="13">{p}</text>
            <path d={`M494 ${106 + i * 92}H524`} stroke={c.dim} strokeWidth="2" />
          </g>
        ))}
        <rect x="524" y="78" width="80" height="240" rx="12" fill={c.green} opacity="0.18" stroke={c.green} strokeOpacity="0.7" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="536" y={96 + i * 52} width="56" height="36" rx="6" fill={c.panel} />
        ))}
        <text x="564" y="342" textAnchor="middle" fill={c.dim} fontFamily={mono} fontSize="11">shared memory</text>
      </>
    ),
  },
  quiz: {
    hue: c.blue,
    alt: "a quiz card with a Java question, four answers and one marked correct",
    draw: (id) => (
      <>
        <rect x="130" y="50" width="380" height="300" rx="18" fill={c.panel} stroke={c.line} />
        <Chip x={150} y={68} label="Java · OOP" color={c.orange} />
        <text x="476" y="86" textAnchor="end" fill={c.dim} fontFamily={mono} fontSize="12">Q 3 / 10</text>
        <rect x="150" y="112" width="300" height="9" rx="4.5" fill={c.text} opacity="0.85" />
        <rect x="150" y="130" width="220" height="9" rx="4.5" fill={c.text} opacity="0.6" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="150" y={160 + i * 44} width="340" height="34" rx="10"
              fill={i === 2 ? c.green : c.panel2} fillOpacity={i === 2 ? 0.18 : 1} stroke={i === 2 ? c.green : c.line} />
            <circle cx="170" cy={177 + i * 44} r="7" fill="none" stroke={i === 2 ? c.green : c.dim} strokeWidth="2" />
            {i === 2 ? <circle cx="170" cy={177 + i * 44} r="3" fill={c.green} /> : null}
            <rect x="188" y={173 + i * 44} width={[160, 120, 190, 140][i]} height="8" rx="4" fill={c.dim} />
          </g>
        ))}
        <circle cx="540" cy="70" r="26" fill={`url(#${id}-accent)`} />
        <text x="540" y="76" textAnchor="middle" fill="#1a0d05" fontFamily={mono} fontSize="14" fontWeight="700">AI</text>
      </>
    ),
  },
  website: {
    hue: c.orange,
    alt: "a browser window showing this portfolio, with a chat panel, project cards and a database behind it",
    draw: (id) => (
      <>
        <Window x={60} y={40} w={520} h={320} title="portfolio">
          <rect x="84" y="98" width="200" height="22" rx="4" fill={c.text} opacity="0.9" />
          <rect x="84" y="128" width="150" height="22" rx="4" fill={c.text} opacity="0.9" />
          <rect x="234" y="140" width="10" height="10" rx="2" fill={c.orange} />
          <rect x="84" y="166" width="190" height="7" rx="3.5" fill={c.dim} />
          <rect x="84" y="180" width="160" height="7" rx="3.5" fill={c.dim} />
          <rect x="84" y="200" width="70" height="22" rx="11" fill={`url(#${id}-accent)`} />
          <rect x="162" y="200" width="70" height="22" rx="11" fill="none" stroke={c.line} />
          <rect x="330" y="92" width="226" height="140" rx="10" fill={c.panel2} stroke={c.line} />
          <rect x="344" y="108" width="120" height="16" rx="8" fill={c.base} />
          <rect x="420" y="134" width="120" height="16" rx="8" fill={c.orange} opacity="0.8" />
          <rect x="344" y="160" width="150" height="16" rx="8" fill={c.base} />
          <rect x="344" y="202" width="198" height="18" rx="9" fill={c.base} stroke={c.line} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={84 + i * 160} y="252" width="148" height="88" rx="10" fill={c.panel2} stroke={c.line} />
          ))}
        </Window>
        <Chip x={500} y={22} label="Next.js" color={c.text} />
        <Chip x={30} y={334} label="MongoDB" color={c.green} />
      </>
    ),
  },
  status: {
    hue: c.blue,
    alt: "an ISP status dashboard with health scores, an outage map with report clusters, and an incident card",
    draw: () => (
      <>
        <rect x="40" y="44" width="250" height="312" rx="16" fill={c.panel} stroke={c.line} />
        <text x="60" y="76" fill={c.dim} fontFamily={mono} fontSize="12">network status · Lahore</text>
        {[
          { col: c.green, w: 150 },
          { col: c.green, w: 136 },
          { col: c.orange, w: 92 },
          { col: "#ef4444", w: 64 },
        ].map((r, i) => (
          <g key={i}>
            <rect x="60" y={96 + i * 58} width="210" height="44" rx="10" fill={c.panel2} />
            <circle cx="80" cy={118 + i * 58} r="6" fill={r.col} />
            <rect x="96" y={108 + i * 58} width="70" height="8" rx="4" fill={c.text} opacity="0.75" />
            <rect x="96" y={122 + i * 58} width={r.w * 0.9} height="6" rx="3" fill={r.col} opacity="0.55" />
          </g>
        ))}
        <rect x="310" y="44" width="290" height="200" rx="16" fill={c.panel} stroke={c.line} />
        <path d="M330 120c40-30 80 10 120-12s80-30 130 4M330 190c50-20 90 20 140-6s60-14 110 6" stroke={c.line} strokeWidth="10" fill="none" opacity="0.6" />
        <circle cx="400" cy="130" r="30" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="2" />
        <text x="400" y="135" textAnchor="middle" fill={c.text} fontFamily={mono} fontSize="13" fontWeight="700">54</text>
        <circle cx="500" cy="100" r="18" fill={c.orange} fillOpacity="0.25" stroke={c.orange} strokeWidth="2" />
        <circle cx="540" cy="190" r="12" fill={c.dim} fillOpacity="0.3" stroke={c.dim} strokeWidth="2" />
        <circle cx="460" cy="200" r="8" fill={c.dim} fillOpacity="0.3" stroke={c.dim} strokeWidth="2" />
        <rect x="310" y="262" width="290" height="94" rx="16" fill={c.panel} stroke={c.line} />
        <rect x="330" y="280" width="96" height="22" rx="11" fill="#ef4444" />
        <text x="378" y="295" textAnchor="middle" fill="#fff" fontFamily={mono} fontSize="11" fontWeight="700">major outage</text>
        <rect x="330" y="314" width="180" height="8" rx="4" fill={c.text} opacity="0.75" />
        <rect x="330" y="330" width="120" height="6" rx="3" fill={c.dim} />
        <text x="580" y="296" textAnchor="end" fill={c.dim} fontFamily={mono} fontSize="11">92%</text>
      </>
    ),
  },
  transformer: {
    hue: c.blue,
    alt: "a stack of transformer blocks turning tokens into predictions",
    draw: () => (
      <>
        {["tokens", "embeddings", "attention", "MLP", "predictions"].map((t, i) => (
          <g key={t}>
            <rect x="200" y={300 - i * 60} width="240" height="44" rx="10" fill={i === 2 || i === 3 ? c.orange : c.panel2} fillOpacity={i === 2 || i === 3 ? 0.25 : 1} stroke={c.line} />
            <text x="320" y={327 - i * 60} textAnchor="middle" fill={c.text} fontFamily={mono} fontSize="13">{t}</text>
          </g>
        ))}
      </>
    ),
  },
  generic: {
    hue: c.orange,
    alt: "an application window",
    draw: () => (
      <Window x={110} y={60} w={420} h={280}>
        <rect x="134" y="120" width="180" height="12" rx="6" fill={c.text} opacity="0.8" />
        <rect x="134" y="146" width="300" height="8" rx="4" fill={c.dim} />
        <rect x="134" y="162" width="260" height="8" rx="4" fill={c.dim} />
      </Window>
    ),
  },
};
