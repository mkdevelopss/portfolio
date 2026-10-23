import Image from "next/image";
import type { Project, VisualKey } from "@/data/types";

/**
 * Real screenshots win. Without one, a labelled schematic of the project's
 * architecture is drawn instead, so no fake product screenshot is ever shown.
 */
export function ProjectVisual({ project, priority = false }: { project: Project; priority?: boolean }) {
  if (project.image) {
    return (
      <div className="visual">
        <Image
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          sizes="(max-width: 860px) 100vw, 560px"
          priority={priority}
        />
      </div>
    );
  }

  return (
    <div className="visual">
      <Schematic kind={project.visual} title={project.title} />
      <span className="visual-tag">Schematic, not a screenshot</span>
    </div>
  );
}

function Schematic({ kind, title }: { kind: VisualKey; title: string }) {
  const label = `Schematic for ${title}`;
  switch (kind) {
    case "pipeline":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: documents, chunks, vectors, matching and an answer, with a not-found branch`}>
          <rect className="v-box" x="8" y="70" width="52" height="36" />
          <rect className="v-box" x="70" y="70" width="52" height="36" />
          <rect className="v-box" x="132" y="70" width="52" height="36" />
          <rect className="v-accent-fill" x="194" y="70" width="52" height="36" />
          <rect className="v-fill" x="256" y="70" width="56" height="36" />
          <text className="v-text" x="34" y="92" textAnchor="middle">Docs</text>
          <text className="v-text" x="96" y="92" textAnchor="middle">Chunks</text>
          <text className="v-text" x="158" y="92" textAnchor="middle">Vectors</text>
          <text className="v-text" x="220" y="92" textAnchor="middle">Match</text>
          <text className="v-text-inv" x="284" y="92" textAnchor="middle">Answer</text>
          <path className="v-line" d="M60 88h10M122 88h10M184 88h10M246 88h10" />
          <rect className="v-box" x="194" y="16" width="52" height="30" />
          <text className="v-text" x="220" y="35" textAnchor="middle">Question</text>
          <path className="v-line" d="M220 46v24" />
          <rect className="v-box" x="132" y="130" width="52" height="30" strokeDasharray="4 3" />
          <text className="v-text" x="158" y="149" textAnchor="middle">Store</text>
          <path className="v-dash" d="M158 106v24" />
          <path className="v-dash" d="M184 145h36v-39" />
          <rect className="v-box" x="256" y="130" width="56" height="30" strokeDasharray="4 3" />
          <text className="v-text" x="284" y="149" textAnchor="middle">Not found</text>
          <path className="v-accent" d="M284 106v24" />
        </svg>
      );
    case "shared-memory":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: three processes reading and writing one shared memory block, guarded by a semaphore`}>
          {[20, 72, 124].map((y, i) => (
            <g key={y}>
              <rect className="v-box" x="10" y={y} width="70" height="36" />
              <text className="v-text" x="45" y={y + 22} textAnchor="middle">Process {"ABC"[i]}</text>
              <path className="v-line" d={`M80 ${y + 18}H120`} />
            </g>
          ))}
          <rect className="v-accent-fill" x="120" y="30" width="90" height="120" />
          <text className="v-text" x="165" y="48" textAnchor="middle">shared memory</text>
          {[60, 86, 112].map((y) => (
            <rect key={y} className="v-box" x="132" y={y} width="66" height="18" />
          ))}
          <text className="v-text-muted" x="165" y="73" textAnchor="middle">message</text>
          <text className="v-text-muted" x="165" y="99" textAnchor="middle">message</text>
          <text className="v-text-muted" x="165" y="125" textAnchor="middle">message</text>
          <path className="v-dash" d="M210 90h38" />
          <rect className="v-fill" x="248" y="66" width="62" height="48" />
          <text className="v-text-inv" x="279" y="94" textAnchor="middle">semaphore</text>
        </svg>
      );
    case "matching":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: people who offer skills linked to people who want them`}>
          <text className="v-text-muted" x="40" y="14">can teach</text>
          <text className="v-text-muted" x="236" y="14">wants to learn</text>
          {[34, 74, 114, 154].map((y) => (
            <g key={y}>
              <circle className="v-box" cx="60" cy={y} r="9" />
              <circle className="v-box" cx="260" cy={y} r="9" />
            </g>
          ))}
          <path className="v-dash" d="M69 34L251 74M69 74L251 34M69 114L251 154M69 154L251 114M69 74L251 114" />
          <path className="v-accent" d="M69 34L251 34M69 114L251 74" />
          <circle className="v-fill" cx="60" cy="34" r="4" />
          <circle className="v-fill" cx="260" cy="34" r="4" />
          <circle className="v-fill" cx="60" cy="114" r="4" />
          <circle className="v-fill" cx="260" cy="74" r="4" />
          <rect className="v-box" x="120" y="82" width="80" height="26" />
          <text className="v-text" x="160" y="99" textAnchor="middle">AI matching</text>
        </svg>
      );
    case "model-compare":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: data is cleaned and balanced, five models are trained, and the results are compared`}>
          <rect className="v-box" x="6" y="68" width="46" height="44" />
          <text className="v-text" x="29" y="94" textAnchor="middle">Data</text>
          <rect className="v-box" x="68" y="68" width="62" height="44" />
          <text className="v-text" x="99" y="87" textAnchor="middle">Clean and</text>
          <text className="v-text" x="99" y="99" textAnchor="middle">balance</text>
          {["Logistic", "KNN", "Forest", "XGBoost", "LightGBM"].map((name, i) => {
            const y = 10 + i * 34;
            return (
              <g key={name}>
                <rect className="v-box" x="152" y={y} width="76" height="24" />
                <text className="v-text" x="190" y={y + 16} textAnchor="middle">{name}</text>
                <path className="v-dash" d={`M130 90L152 ${y + 12}`} />
                <path className="v-dash" d={`M228 ${y + 12}L252 90`} />
              </g>
            );
          })}
          <path className="v-line" d="M52 90h16" />
          <rect className="v-fill" x="252" y="68" width="62" height="44" />
          <text className="v-text-inv" x="283" y="94" textAnchor="middle">Compare</text>
        </svg>
      );
    case "transformer":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: tokens, embeddings, repeated attention and MLP blocks, then output scores`}>
          {[
            { y: 150, t: "tokens", c: "v-box", tc: "v-text" },
            { y: 122, t: "embeddings", c: "v-box", tc: "v-text" },
            { y: 94, t: "attention", c: "v-accent-fill", tc: "v-text" },
            { y: 66, t: "MLP", c: "v-accent-fill", tc: "v-text" },
            { y: 38, t: "scores", c: "v-fill", tc: "v-text-inv" },
          ].map((b) => (
            <g key={b.t}>
              <rect className={b.c} x="100" y={b.y} width="120" height="22" />
              <text className={b.tc} x="160" y={b.y + 15} textAnchor="middle">{b.t}</text>
            </g>
          ))}
          <path className="v-line" d="M160 150v-6M160 122v-6M160 94v-6M160 66v-6" />
          <path className="v-accent" d="M236 62v58h-8M236 62h-8" />
          <text className="v-text" x="244" y="94">x N</text>
        </svg>
      );
    case "chat-app":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: a browser sends chat messages to a FastAPI server, which stores history in SQLite and calls the Groq API`}>
          <rect className="v-box" x="10" y="62" width="74" height="56" />
          <path className="v-line" d="M10 76h74" />
          <text className="v-text" x="47" y="72" textAnchor="middle">browser</text>
          <rect className="v-accent-fill" x="18" y="84" width="40" height="10" />
          <rect className="v-box" x="34" y="100" width="42" height="10" />
          <path className="v-line" d="M84 90h40" />
          <text className="v-text-muted" x="104" y="84" textAnchor="middle">REST</text>
          <rect className="v-fill" x="124" y="66" width="76" height="48" />
          <text className="v-text-inv" x="162" y="94" textAnchor="middle">FastAPI</text>
          <path className="v-line" d="M200 80h34" />
          <rect className="v-accent-fill" x="234" y="56" width="76" height="40" />
          <text className="v-text" x="272" y="80" textAnchor="middle">Groq LLM</text>
          <path className="v-dash" d="M162 114v26" />
          <ellipse className="v-box" cx="162" cy="146" rx="34" ry="8" />
          <path className="v-line" d="M128 146v14c0 4 15 8 34 8s34-4 34-8v-14" />
          <text className="v-text" x="162" y="162" textAnchor="middle">SQLite</text>
          <text className="v-text-muted" x="272" y="116" textAnchor="middle">deployed on Render</text>
        </svg>
      );
    case "gan":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: random noise goes into a generator that makes fake images; a discriminator compares them with real cat photos`}>
          <rect className="v-box" x="8" y="66" width="48" height="48" strokeDasharray="3 3" />
          <text className="v-text" x="32" y="94" textAnchor="middle">noise</text>
          <path className="v-line" d="M56 90h20" />
          <path className="v-fill" d="M76 62l58 14v28l-58 14z" />
          <text className="v-text-inv" x="102" y="94" textAnchor="middle">G</text>
          <path className="v-line" d="M134 90h20" />
          <rect className="v-accent-fill" x="154" y="70" width="40" height="40" />
          <text className="v-text" x="174" y="94" textAnchor="middle">fake</text>
          <rect className="v-box" x="154" y="18" width="40" height="40" />
          <text className="v-text" x="174" y="42" textAnchor="middle">real</text>
          <text className="v-text-muted" x="148" y="42" textAnchor="end">AFHQ cats</text>
          <path className="v-line" d="M194 38l36 36M194 90h36" />
          <path className="v-fill" d="M230 62l58 14v28l-58 14z" />
          <text className="v-text-inv" x="256" y="94" textAnchor="middle">D</text>
          <text className="v-text" x="300" y="150" textAnchor="end">real or fake?</text>
          <path className="v-accent" d="M259 118v18" />
        </svg>
      );
    case "classifier":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: an image passes through MobileNetV2 and is classified as cat, dog or not a cat or dog`}>
          <rect className="v-box" x="10" y="64" width="52" height="52" />
          <path className="v-line" d="M18 104l12-16 10 10 8-8 10 14" />
          <text className="v-text-muted" x="36" y="132" textAnchor="middle">image</text>
          <path className="v-line" d="M62 90h18" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} className="v-box" x={80 + i * 18} y={60 + i * 4} width="14" height={60 - i * 8} />
          ))}
          <text className="v-text" x="122" y="142" textAnchor="middle">MobileNetV2</text>
          <path className="v-line" d="M168 90h22" />
          <path className="v-line" d="M190 90L214 46M190 90h24M190 90l24 44" />
          <rect className="v-fill" x="214" y="34" width="90" height="24" />
          <text className="v-text-inv" x="259" y="50" textAnchor="middle">cat</text>
          <rect className="v-fill" x="214" y="78" width="90" height="24" />
          <text className="v-text-inv" x="259" y="94" textAnchor="middle">dog</text>
          <rect className="v-accent-fill" x="214" y="122" width="90" height="24" />
          <text className="v-text" x="259" y="138" textAnchor="middle">neither</text>
        </svg>
      );
    case "multiscale":
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: ideas from AlexNet, VGG, ResNet, DenseNet and EfficientNet feed one new architecture, which is evaluated on CIFAR-10`}>
          {["AlexNet", "VGG", "ResNet", "DenseNet", "EfficientNet"].map((name, i) => {
            const y = 10 + i * 33;
            return (
              <g key={name}>
                <rect className="v-box" x="8" y={y} width="86" height="24" />
                <text className="v-text" x="51" y={y + 16} textAnchor="middle">{name}</text>
                <path className="v-dash" d={`M94 ${y + 12}L150 90`} />
              </g>
            );
          })}
          <rect className="v-accent-fill" x="150" y="64" width="92" height="52" />
          <text className="v-text" x="196" y="88" textAnchor="middle">SpanScaleNet</text>
          <text className="v-text-muted" x="196" y="102" textAnchor="middle">new design</text>
          <path className="v-line" d="M242 90h18" />
          <rect className="v-fill" x="260" y="70" width="54" height="40" />
          <text className="v-text-inv" x="287" y="94" textAnchor="middle">CIFAR-10</text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 180" role="img" aria-label={`${label}: an application window`}>
          <rect className="v-box" x="30" y="20" width="260" height="140" />
          <path className="v-line" d="M30 44h260" />
          <circle className="v-fill" cx="46" cy="32" r="4" />
          <circle className="v-box" cx="60" cy="32" r="4" />
          <circle className="v-box" cx="74" cy="32" r="4" />
          <rect className="v-accent-fill" x="46" y="60" width="90" height="12" />
          <path className="v-dash" d="M46 88h228M46 104h200M46 120h160" />
          <rect className="v-box" x="46" y="132" width="60" height="16" />
        </svg>
      );
  }
}
