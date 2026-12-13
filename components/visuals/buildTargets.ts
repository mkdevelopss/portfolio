/** Assign actual DOM layers rather than distributing particles over the screen.
 * A frame can have several handles. Only the lead handle paints the layer. */
export type Tool = "write" | "place" | "fit" | "frame" | "guide";
export type Layer = {
  selector: string;
  tool: Tool;
  handles: number;
  duration: number;
};
function layer(selector: string, tool: Tool, handles = 1, duration = 0): Layer {
  return { selector, tool, handles, duration };
}

export const opening = [
  layer(".orbit h1", "write", 1, 1710),
  layer(".orbit .signal,.orbit .role,.orbit .bio,.specialties", "write"),
  layer(".site-header .brand,.header-actions > *,.agent-launch", "place"),
  layer(".nav-desktop .nav-link", "write"),
  layer(".sculpture canvas", "fit", 4, 1900),
  layer(".study-controls > button,.social > a", "place"),
  layer(".study-controls > span,.rotate-note,.orbit-foot > *", "write"),
  layer(".orbit-actions a", "place", 2),
  layer(".orbit-grid", "frame", 2, 1400),
  layer(".orbit-copy", "guide", 1, 1060),
  layer(".site-header .container", "guide", 1, 1280),
];

export const sections = [
  layer(
    "main section:not(.orbit) h2,.section-head .eyebrow,.reel-heading .eyebrow,.lab > .container > .eyebrow",
    "write",
  ),
  layer(".cut-details h3,.cut-details p,.cut-details small","write"),
  layer(".cut-actions a,.cut-tech span,.cut-top a,.lab-invite a","place"),
  layer(".cut-shot .mock-wide","fit",4,1100),
  layer(".cut-shot .mock-phone","frame",3,1100),
  layer(".cut-controls","guide"),
  layer("#films > a", "frame", 2),
  layer("#films img", "fit", 2),
  layer("#films small,#films p", "write"),
  layer("#films strong", "place"),
  layer(".reel-screen", "fit", 4, 1360),
  layer(".reel-frame,.reel-nav", "frame", 2),
  layer(".reel-nav img", "fit"),
  layer(
    ".reel-nav button span,.reel-nav b,.vp-window-title,.reel-caption div a,.reel-caption p",
    "write",
  ),
  layer(
    ".reel-controls button,.reel-caption .talk,.vp-traffic i,.vp-window-live",
    "place",
  ),
  layer(
    ".archive-tools > *,.filters .chip,.preview-controls button,.gh-head-meta > *",
    "place",
  ),
  layer(".preview-progress", "guide"),
  layer(".preview-controls > span", "write"),
  layer(".archive-card,.preview-track .repo", "frame", 2),
  layer(".work-preview,.repo-shot", "fit", 2),
  layer(
    ".archive-card h3,.archive-card p,.repo h3,.repo p,.archive-card .label",
    "write",
  ),
  layer(
    ".archive-links > *,.repo-links > *,.archive-card .status,.repo-meta li",
    "place",
  ),
  layer(".vp-stats > div,.experiments article,.vp-quicklinks a", "frame", 2),
  layer(
    ".vp-stats dd,.vp-stats dt,.lab-kicker,.experiments h3,.experiments h3 + p,.vp-quicklinks :is(small,strong,em)",
    "write",
  ),
  layer(
    ".vp-stat-icon,.bid-tabs button,.experiments .play,.vp-quick-icon",
    "place",
  ),
  layer(".receipt,.bid", "guide"),
  layer(".journey-card,.principles li,.skill-card", "frame", 2),
  layer(
    ".journey-when,.journey-card h3,.journey-org,.journey-card .plain li,.about-copy > p,.principles h3,.principles p,.interests .label,.skill-card h3,#skills .section-head h2 + p",
    "write",
  ),
  layer(".journey-card .badge,.interests .badge,.legend li", "place"),
  layer(".skill-list > li", "guide"),
  layer(".avatar,.portrait", "fit", 4),
  layer(
    ".closing-status > span,.closing-note,.footer-name,.footer-note",
    "write",
  ),
  layer(".closing-mail,.closing-links > a,.footer-nav > li", "place"),
  layer(".closing-content,.footer-grid", "frame", 2),
  layer(".footer-base,.closing-links", "guide"),
];
