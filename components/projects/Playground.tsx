"use client";
import { useState } from "react";
import { palette } from "./looks";
import { tours } from "@/data/tours";
const cash = (amount: number) => "Rs " + amount.toLocaleString("en-US");
function Choices({
  options,
  value,
  onPick,
}: {
  options: string[];
  value: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="play-options">
      {options.map((option, i) => (
        <button type="button" key={option} aria-pressed={i === value} onClick={() => onPick(i)}>
          {option}
        </button>
      ))}
    </div>
  );
}
function Dial({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  amount,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (n: number) => void;
  amount?: string;
}) {
  return (
    <label>
      {label} <b>{amount ?? value}</b>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}
function Order() {
  const [item, pick] = useState(0),
    [heat, set] = useState(0),
    [qty, count] = useState(1),
    [stage, advance] = useState(0);
  const dishes = ["Chicken biryani", "Chicken karahi", "Dal makhani"];
  const spice = ["Mild", "Medium", "Hot"];
  return (
    <>
      <h3>Table 07 · {["Build a ticket", "Sent to kitchen", "Ready to serve", "Served"][stage]}</h3>
      {!stage && (
        <>
          <Choices options={dishes} value={item} onPick={pick} />
          <Choices options={spice} value={heat} onPick={set} />
          <Dial label="Servings" min={1} max={6} value={qty} onChange={count} />
        </>
      )}
      <output>
        {qty} × {dishes[item]} · {spice[heat]}
        <b>{cash([550, 950, 340][item] * qty)}</b>
      </output>
      <button onClick={() => advance((stage + 1) % 4)}>
        {["Send sample order", "Mark ready", "Serve table", "New order"][stage]}
      </button>
      <a href="/demos/fooddora.html#demo">Play a full shift →</a>
    </>
  );
}
function Sales() {
  const [units, set] = useState(48),
    [rate, change] = useState(70);
  const sales = units * 1250,
    paid = (sales * rate) / 100;
  return (
    <>
      <h3>Route 04 · Today’s sales</h3>
      <Dial label="Cases sold" min={0} max={100} value={units} onChange={set} />
      <Dial
        label="Collected"
        min={0}
        max={100}
        value={rate}
        amount={rate + "%"}
        step={10}
        onChange={change}
      />
      <div className="play-bars">
        {[
          ["Invoiced", sales],
          ["Received", paid],
          ["Outstanding", sales - paid],
        ].map(([name, n]) => (
          <div key={name}>
            <span>{name}</span>
            <i style={{ width: Number(n) / 1250 + "%" }} />
            <b>{cash(Number(n))}</b>
          </div>
        ))}
      </div>
      <output>At Rs 1,250 per case, {100 - units} cases remain in the van.</output>
    </>
  );
}
function Repair() {
  const [priority, set] = useState(0);
  const bids = [
    ["Gulberg", 6800, 14, 2],
    ["Township", 7400, 90, 4],
    ["Johar Town", 7900, 30, 1],
  ] as const;
  const list = [...bids].sort((a, b) => [a[1] - b[1], b[2] - a[2], a[3] - b[3]][priority]);
  return (
    <>
      <h3>Which shop gets the repair?</h3>
      <Choices options={["Lowest price", "Longest warranty", "Fastest"]} value={priority} onPick={set} />
      <div aria-live="polite">
        {list.map(([shop, price, days, hours], i) => (
          <div key={shop} className="play-bid">
            <strong>
              {i === 0 ? "★ " : ""}
              {shop}
            </strong>
            <span>
              {days} days · {hours}h
            </span>
            <b>{cash(price)}</b>
          </div>
        ))}
      </div>
    </>
  );
}
const passages = [
  [
    "Returns · §1",
    "Unused items can be returned within 30 days with a receipt.",
    /return|receipt|unused|refund|days|window/i,
  ],
  ["Delivery · §2", "Domestic delivery takes 3 to 5 working days.", /deliver|shipping time|arrive/i],
  [
    "Exchange · §3",
    "An exchange is available in store when the replacement is in stock.",
    /exchang|replacement/i,
  ],
] as const;
function Inquiry() {
  const [q, type] = useState("Can I return an unused item?"),
    [answer, ask] = useState("");
  const hit = passages.find(([, , pattern]) => pattern.test(answer));
  return (
    <>
      <h3>Ask the shop handbook</h3>
      <p>Local keyword search across three sample passages. Try returns, delivery or exchanges.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q.trim());
        }}
      >
        <input
          required
          maxLength={180}
          aria-label="Policy question"
          value={q}
          onChange={(e) => {
            type(e.target.value);
            ask("");
          }}
        />
        <button disabled={!q.trim()}>Find source</button>
      </form>
      {answer && (
        <output>
          {hit ? (
            <>
              <small>{hit[0]}</small>
              {hit[1]}
            </>
          ) : (
            "No matching passage. Check with the shop."
          )}
        </output>
      )}
      <details>
        <summary>Read the handbook</summary>
        {passages.map(([name, text]) => (
          <p key={name}>
            <b>{name}</b> · {text}
          </p>
        ))}
      </details>
    </>
  );
}
function Review() {
  const [sample, set] = useState(0),
    [done, run] = useState(false);
  const cases = [
    [
      "Empty cart",
      "const total = items.map(i => i.price)\n  .reduce((a, b) => a + b);",
      "An empty cart throws. Start reduce at 0 and test an empty array.",
    ],
    [
      "Free delivery",
      "const fee = delivery || 250;",
      "Zero is a valid delivery fee. Use delivery ?? 250 to preserve free delivery.",
    ],
    [
      "Fixed",
      "const fee = delivery ?? 250;",
      "The fallback now preserves zero. Test 0, null and a positive fee.",
    ],
  ];
  return (
    <>
      <h3>Review a checkout change</h3>
      <Choices
        options={cases.map((c) => c[0])}
        value={sample}
        onPick={(i) => {
          set(i);
          run(false);
        }}
      />
      <pre>{cases[sample][1]}</pre>
      <button onClick={() => run(true)}>Run sample review</button>
      {done && <output>{cases[sample][2]}</output>}
    </>
  );
}
function More({ id }: { id: string }) {
  const [index, pick] = useState(0),
    [n, set] = useState(2),
    [extra, change] = useState(false);
  if (id === "hal") {
    const options = ["Desk fan", "Mini fan", "USB fan"],
      price = [1850, 1790, 1450][index],
      ship = [0, 200, 300][index];
    return (
      <>
        <h3>Compare checkout totals</h3>
        <Choices options={options} value={index} onPick={pick} />
        <Dial label="Quantity" min={1} value={n} max={5} onChange={set} />
        <button aria-pressed={extra} onClick={() => change(!extra)}>
          Gift wrap · Rs 100
        </button>
        <output>
          {cash(n * price)} + {cash(ship)} delivery{extra ? " + wrapping" : ""}
          <b>{cash(n * price + ship + (extra ? 100 : 0))}</b>
        </output>
      </>
    );
  }
  if (id === "jazan")
    return (
      <>
        <h3>Estimate a fit-out</h3>
        <Dial label="Floor area (m²)" min={1} max={100} value={n} onChange={set} />
        <Choices options={["Basic", "Standard", "Premium"]} value={index} onPick={pick} />
        <button aria-pressed={extra} onClick={() => change(!extra)}>
          Include 10% contingency
        </button>
        <output>
          AED {[350, 550, 800][index]} per m² · Planning estimate
          <b>AED {Math.round(n * [350, 550, 800][index] * (extra ? 1.1 : 1)).toLocaleString("en-US")}</b>
        </output>
      </>
    );
  const data: Record<string, [string, string[], string[]]> = {
    analyzer: [
      "Inspect a sample repository",
      ["Stack", "Dependencies", "Activity"],
      [
        "TypeScript 68% · CSS 22% · HTML 10%",
        "15 packages. One update available for the chart library.",
        "18 commits this week, up from 12 last week.",
      ],
    ],
    groq: [
      "Explain caching",
      ["In one sentence", "By analogy", "As code"],
      [
        "A cache saves a result so the next request can reuse it.",
        "Keep a frequently used book on your desk to save another trip to the library.",
        "const result = cache[key] ??= compute(key);",
      ],
    ],
    brief: [
      "“Let shoppers save a cart.”",
      ["User story", "Acceptance test", "Open question"],
      [
        "As a shopper, I want to resume checkout later with the same items.",
        "Given a saved cart, when I reopen it, then the quantities match and current prices are checked.",
        "How long should a guest cart survive after the browser closes?",
      ],
    ],
  };
  const [title, options, answers] = data[id];
  return (
    <>
      <h3>{title}</h3>
      <Choices options={options} value={index} onPick={pick} />
      <output key={index}>{answers[index]}</output>
    </>
  );
}
export function Playground({ id }: { id: string }) {
  const Demo = (
    {
      fooddora: Order,
      marketbid: Repair,
      distribution: Sales,
      inkwell: Inquiry,
      reviewer: Review,
    } as Record<string, React.ComponentType>
  )[id];
  return (
    <div className="play-box" style={palette(id)}>
      <small>Interactive example · sample data</small>
      {Demo ? <Demo /> : <More id={id} />}
    </div>
  );
}
export function Lab({ slugs }: { slugs: string[] }) {
  const [index, select] = useState(0);
  const slug = slugs[index];
  if (!slug) return <p>No examples available.</p>;
  return (
    <div className="lab-grid">
      <Choices options={slugs.map((s) => tours[s].name)} value={index} onPick={select} />
      <div>
        <Playground key={slug} id={tours[slug].id} />
        <a href={"/projects/" + slug}>Inside {tours[slug].name} →</a>
      </div>
    </div>
  );
}
