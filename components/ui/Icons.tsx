import type { SVGProps } from "react";

/** Small generic line icons. Decorative: always pair them with visible text. */
function Base(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}

export const ArrowRight = () => (
  <Base className="arrow">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);
export const ArrowUpRight = () => (
  <Base>
    <path d="M7 17L17 7M8 7h9v9" />
  </Base>
);
export const Download = () => (
  <Base>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Base>
);
export const Mail = () => (
  <Base>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </Base>
);
export const Code = () => (
  <Base>
    <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />
  </Base>
);
export const Profile = () => (
  <Base>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2.2" />
    <path d="M5.8 16c.6-1.8 1.8-2.7 3.2-2.7s2.6.9 3.2 2.7M14.5 9h4M14.5 13h3" />
  </Base>
);
export const Pin = () => (
  <Base>
    <path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z" />
    <circle cx="12" cy="10" r="2.2" />
  </Base>
);
export const Repo = () => (
  <Base>
    <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" />
    <path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6" />
  </Base>
);
export const Star = () => (
  <Base>
    <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
  </Base>
);
export const Moon = () => (
  <Base>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </Base>
);
export const Sparkle = () => (
  <Base>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
  </Base>
);

export const Playback = ({pause=false}:{pause?:boolean}) => (
  <Base className="playback-icon" width="16" height="16" fill="currentColor" stroke="none">
    <path d={pause?"M5 4h5v16H5zm9 0h5v16h-5z":"M5 3l15 9-15 9z"}/>
  </Base>
);
