"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hero scene: a desk by a window that looks out over Lahore.
 * The sky follows the real time in Lahore. The laptop browses real projects
 * and the phone shows a matching notification. Everything moves with CSS
 * transforms and opacity only, so the browser composites it without repainting;
 * the only script is a clock check twice a minute.
 *
 * The root keeps the old sculpture's contract (`.hero-stage`, `data-playing`,
 * `.replay-build`) so the cursor build animation and the typing line still sync.
 */

const projects = [
  { slug: "fooddora", title: "FoodDora", url: "fooddora.app", about: "Restaurant bookings & QR ordering", icon: "🍛", ping: "New order · Table 7" },
  { slug: "marketbid", title: "MarketBid", url: "marketbid.pk", about: "Repair quotes & electronics marketplace", icon: "🔧", ping: "Quote accepted · Rs 4,500" },
  { slug: "distributionos", title: "DistributionOS", url: "distributionos.app", about: "Inventory, credit & deliveries", icon: "📦", ping: "32 deliveries today" },
  { slug: "hal-pk", title: "Hal.pk", url: "hal.pk", about: "Shopping catalogue with delivery checks", icon: "🛒", ping: "Free delivery unlocked" },
];

// Approximate sunrise and sunset in Lahore for each month, in minutes after midnight.
const sun: [number, number][] = [
  [425, 1050], [410, 1075], [375, 1095], [340, 1115], [310, 1135], [300, 1150],
  [310, 1150], [330, 1130], [350, 1095], [370, 1060], [395, 1030], [420, 1030],
];

type Phase = "day" | "dusk" | "night";
const labels: Record<Phase, string> = { day: "☀ Daytime", dusk: "🌇 Golden hour", night: "🌙 Still shipping" };

function lahoreNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", month: "numeric", hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = get("hour") % 24, minute = get("minute"), month = get("month") - 1;
  const minutes = hour * 60 + minute;
  const [rise, set] = sun[month] ?? sun[0];
  const phase: Phase =
    minutes >= rise + 30 && minutes < set - 30 ? "day"
    : (minutes >= rise - 45 && minutes < rise + 30) || (minutes >= set - 30 && minutes < set + 45) ? "dusk"
    : "night";
  const time = String(hour).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
  return { phase, time };
}

const windows = [[3,72],[5,80],[9,76],[10,64],[12,72],[16,82],[19,86],[90,70],[92,80],[87,76],[95,84],[97,90],[52,86],[58,86],[64,86],[70,86],[76,86]];

export function LahoreDesk({ resumeHref }: { resumeHref?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [now, setNow] = useState<{ phase: Phase; time: string } | null>(null);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => setPlaying(!motion.matches);
    reset();
    motion.addEventListener("change", reset);
    const tick = () => setNow(lahoreNow());
    tick();
    const clock = window.setInterval(tick, 30000);
    // Fade between times of day only after the first one is shown.
    const ready = requestAnimationFrame(() => requestAnimationFrame(() => root.current?.setAttribute("data-ready", "")));
    const node = root.current!;
    const seen = new IntersectionObserver(([e]) => node.toggleAttribute("data-offscreen", !e.isIntersecting));
    seen.observe(node);
    // Chrome hands an animation to the graphics thread only if it starts while
    // visible. The site's opening build hides the scene first, so hold the
    // animations until it is shown, or they would tick on the main thread.
    let wait = 0;
    const shown = () => {
      for (let el: Element | null = node.querySelector(".dk-scene"); el; el = el.parentElement)
        if (Number(getComputedStyle(el).opacity) < 0.99) return false;
      return true;
    };
    const hold = () => {
      cancelAnimationFrame(wait);
      node.setAttribute("data-held", "");
      if (node.closest("[data-staged]") || node.querySelector("[data-staged]")) return;
      const started = performance.now();
      const check = () => {
        if (shown() || performance.now() - started > 4000) node.removeAttribute("data-held");
        else wait = requestAnimationFrame(check);
      };
      wait = requestAnimationFrame(check);
    };
    hold();
    const staging = new MutationObserver(hold);
    staging.observe(node, { subtree: true, attributes: true, attributeFilter: ["data-staged"] });
    // The laptop shows the next project each time the cursor's 5s loop ends,
    // so the screen, toast, cursor click and phone buzz stay in step.
    const cursor = node.querySelector(".dk-cursor")!;
    let current = 0;
    const show = (i: number) => node.setAttribute("data-p", String((current = i % projects.length)));
    const first = () => show(0);
    const next = () => show(current + 1);
    cursor.addEventListener("animationstart", first);
    cursor.addEventListener("animationiteration", next);
    return () => {
      cursor.removeEventListener("animationstart", first);
      cursor.removeEventListener("animationiteration", next);
      staging.disconnect();
      cancelAnimationFrame(wait);
      motion.removeEventListener("change", reset);
      clearInterval(clock);
      cancelAnimationFrame(ready);
      seen.disconnect();
    };
  }, []);

  const phase = now?.phase ?? "night";
  return (
    <div ref={root} className="hero-stage dk" data-held="" data-p="0" data-playing={playing === true} data-t={phase}>
      <div className="dk-frame">
      <div className="dk-scene" role="img" aria-label={`Muzammil's desk by a window overlooking Lahore${now ? `, ${now.time} Lahore time` : ""}. The laptop shows his projects.`}>
        <div className="dk-wall" /><div className="dk-wall dk-dusk dk-fade" /><div className="dk-wall dk-night dk-fade" />
        <div className="dk-win" aria-hidden="true">
          <div className="dk-sky" /><div className="dk-sky dk-dusk dk-fade" /><div className="dk-sky dk-night dk-fade" /><div className="dk-stars dk-fade" />
          <div className="dk-orb dk-sun" /><div className="dk-orb dk-moon" />
          <div className="dk-cloud dk-fade" /><div className="dk-cloud dk-c2 dk-fade" />
          <svg className="dk-city" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice">
            <g fill="currentColor">
              <rect x="0" y="120" width="28" height="70" /><rect x="30" y="98" width="22" height="92" /><rect x="54" y="130" width="30" height="60" />
              {/* Minar-e-Pakistan */}
              <path d="M96 190 L104 158 Q112 150 116 150 L118 60 L120 44 Q121 36 123 34 L124 22 L125 34 Q127 36 128 44 L130 60 L132 150 Q136 150 144 158 L152 190Z" />
              <ellipse cx="124" cy="40" rx="7" ry="5" /><rect x="123.3" y="12" width="1.4" height="12" /><path d="M84 190 Q100 168 124 166 Q148 168 164 190Z" />
              {/* Badshahi Mosque */}
              <rect x="196" y="128" width="130" height="62" /><path d="M232 128 Q232 100 261 96 Q290 100 290 128Z" /><rect x="260.3" y="84" width="1.4" height="14" />
              <path d="M206 128 Q206 112 220 110 Q234 112 234 128Z" /><path d="M288 128 Q288 112 302 110 Q316 112 316 128Z" />
              <rect x="184" y="86" width="9" height="104" /><path d="M182 88 L188.5 76 L195 88Z" /><rect x="329" y="86" width="9" height="104" /><path d="M327 88 L333.5 76 L340 88Z" />
              <rect x="346" y="112" width="24" height="78" /><rect x="372" y="138" width="28" height="52" /><rect x="164" y="146" width="18" height="44" />
            </g>
          </svg>
          <div className="dk-lights dk-fade">
            {windows.map(([x, y], i) => <i key={i} style={{ left: x + "%", top: y + "%", animationDelay: -((i * 1.7) % 9) + "s" }} />)}
          </div>
          <div className="dk-mullion" /><div className="dk-glass" />
        </div>
        <div className="dk-sill" />
        <div className="dk-beam dk-fade" />
        <div className="dk-board" />
        <div className="dk-sticky" aria-hidden="true">ship it!<br />✓ fooddora<br />✓ marketbid<br />☐ your idea?</div>
        <div className="dk-sticky dk-s2" aria-hidden="true">CV<br />↓ grab it</div>
        <div className="dk-lampglow dk-fade" />
        <div className="dk-lamp"><i className="dk-arm" /><i className="dk-head" /><i className="dk-bulb" /><i className="dk-foot" /></div>
        <div className="dk-under" /><div className="dk-leg dk-l" /><div className="dk-leg dk-r" /><div className="dk-desk" />
        <div className="dk-plant"><i /><i /><i /></div>
        <div className="dk-laptop">
          <div className="dk-screen">
            <div className="dk-bar"><span className="dk-dots"><i /><i /><i /></span>
              <div className="dk-url">{projects.map((p) => <span key={p.slug}>🔒 {p.url}</span>)}</div>
            </div>
            <div className="dk-shots">
              {projects.map((p, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p.slug} src={`/images/desk/${p.slug}.webp`} alt="" width={720} height={450} decoding="async" loading={i ? "lazy" : "eager"} />
              ))}
            </div>
            <div className="dk-cap">
              {projects.map((p) => <span key={p.slug}><b>{p.title}</b><small>{p.about}</small></span>)}
              <span className="dk-open">Open ↗</span>
            </div>
            <div className="dk-cursor"><svg viewBox="0 0 18 21"><path d="M0 0L16 11.6L8.7 12.8L5.3 18.5Z" fill="#fff" stroke="#1b1430" strokeWidth="1.2" strokeLinejoin="round" /></svg></div>
          </div>
          <div className="dk-base" />
        </div>
        <div className="dk-toasts" aria-hidden="true">
          {projects.map((p) => <span key={p.slug} className="dk-toast"><i>{p.icon}</i><b>{p.ping}</b><small>{p.title}</small></span>)}
        </div>
        <div className="dk-phone" />
        <div className="dk-steam"><i /><i /><i /></div><div className="dk-chai" />
        <div className="dk-clock" aria-hidden="true"><b>●</b><span>Lahore · {now ? now.time : "--:--"} · {labels[phase]}</span></div>
      </div>
      <a className="dk-hot" href="#projects" data-label="See all projects" aria-label="See all projects" style={{ left: "84%", top: "52%" }}><i /></a>
      <a className="dk-hot" href="#contact" data-label="Message me" aria-label="Message me" style={{ left: "11.3%", top: "64%" }}><i /></a>
      {resumeHref && <a className="dk-hot" href={resumeHref} download data-label="Download CV" aria-label="Download CV" style={{ left: "88%", top: "25%" }}><i /></a>}
      <a className="dk-hot" href="#about" data-label="About me · fuelled by chai" aria-label="About me" style={{ left: "35.5%", top: "69%" }}><i /></a>
      <span className="dk-hot" data-label="Lahore, Pakistan · live time" aria-hidden="true" style={{ left: "23%", top: "20%" }}><i /></span>
      </div>
      <div className="study-controls dk-controls" role="group" aria-label="Scene animation">
        <span>Live from Lahore</span>
        <button type="button" className="replay-build" aria-label="Replay opening animation" title="Replay opening animation">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 8a6.6 6.6 0 1 1 .6 5.1M3.5 3.5V8H8" /></svg>
        </button>
        <button type="button" aria-label={playing ? "Pause animation" : "Play animation"} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">{playing ? <path d="M7 5v10m6-10v10" /> : <path d="M6 4v12l10-6Z" />}</svg>
        </button>
      </div>
    </div>
  );
}
