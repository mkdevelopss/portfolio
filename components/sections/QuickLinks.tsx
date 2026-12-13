import { ArrowRight, Code, Pin, Profile } from "@/components/ui/Icons";
import { profile } from "@/data/profile";

/** A compact way to discover the substantive sections beneath the projects. */
export function QuickLinks() {
  return (
    <div className="container">
      <nav className="vp-quicklinks" aria-label="Explore my background">
        <a href="/about#skills">
          <span className="vp-quick-icon"><Code /></span>
          <span><small>MY TOOLBOX</small><strong>Skills</strong><em>Python · PyTorch · FastAPI</em></span>
          <ArrowRight />
        </a>
        <a href="/about#experience">
          <span className="vp-quick-icon"><Profile /></span>
          <span><small>MY JOURNEY</small><strong>Experience &amp; education</strong><em>Devsinc · UMT</em></span>
          <ArrowRight />
        </a>
        <a href="/about#about">
          <span className="vp-quick-icon"><Pin /></span>
          <span><small>BEHIND THE CODE</small><strong>About me</strong><em>{profile.location || "Building with curiosity"}</em></span>
          <ArrowRight />
        </a>
      </nav>
    </div>
  );
}
