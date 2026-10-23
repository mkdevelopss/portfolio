import { CurrentYear } from "@/components/layout/CurrentYear";
import type { NavItem } from "@/components/layout/Header";
import { ExternalLink } from "@/components/ui/ExternalLink";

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
              {items.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
              {email ? (
                <li>
                  <a href={`mailto:${email}`}>Email</a>
                </li>
              ) : null}
              {github ? (
                <li>
                  <ExternalLink href={github}>GitHub</ExternalLink>
                </li>
              ) : null}
              {linkedin ? (
                <li>
                  <ExternalLink href={linkedin}>LinkedIn</ExternalLink>
                </li>
              ) : null}
            </ul>
          </nav>
        </div>
        <div className="footer-base">
          <span>
            &copy; <CurrentYear /> {name}
          </span>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
