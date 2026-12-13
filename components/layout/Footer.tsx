import { CurrentYear } from "@/components/layout/CurrentYear";
import type { NavItem } from "@/components/layout/Header";

interface FooterProps {
  name: string;
  descriptor: string;
  items: NavItem[];
  email?: string;
  github?: string;
  linkedin?: string;
}

export function Footer({ name, descriptor, items, email, github, linkedin }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-name">{name}</p>
            <p className="footer-note">{descriptor}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="footer-nav">
              <li><a href="/recruiter">Recruiter view</a></li>
              {items.map((item) => (
                <li key={item.id}>
                  <a href={item.href??`#${item.id}`}>{item.label}</a>
                </li>
              ))}
              {email ? (
                <li>
                  <a href={`mailto:${email}`}>Email</a>
                </li>
              ) : null}
              {github ? (
                <li>
                  <a href={github} target="_blank" rel="noopener noreferrer">
                    GitHub<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ) : null}
              {linkedin ? (
                <li>
                  <a href={linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
        </div>
        <div className="footer-base">
          <span>
            &copy; <CurrentYear /> {name}. Built with Next.js, MongoDB and Groq.
          </span>
          <a href="#top">Back to top &uarr;</a>
        </div>
      </div>
    <p className="container" style={{fontSize:".82rem",paddingBottom:"1rem"}}>Anonymous page and action totals help me improve this site. These counters use no tracking cookies.</p>
    </footer>
  );
}
