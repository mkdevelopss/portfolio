"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

import Link from "next/link";
import { usePathname } from "next/navigation";
export interface NavItem {
  href?: string;
  id: string;
  label: string;
}

interface HeaderProps {
  shortName: string;
  name: string;
  items: NavItem[];
  resumeHref?: string;
}

export function Header({ shortName, name, items, resumeHref }: HeaderProps) {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1081px)");
    const onChange = () => {
      if (query.matches) dialogRef.current?.close();
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function openMenu() {
    dialogRef.current?.showModal();
    setMenuOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <header className="site-header">
      <div className="container">
        <Link className="brand" href="/" aria-label={`${name}, home`}>
          <svg className="monogram" viewBox="0 0 60 32" aria-hidden="true">
            <path fill="currentColor" d="M0 30 6 2h6l6 15L30 2h7l-6 28h-7l3.5-16-11 13L11 14 7 30Z" />
            <path fill="var(--orbit)" d="M34 30 40 2h7l-2.5 11L55 2h5L47 16l10 14h-9l-5-9-2 9Z" />
          </svg>
        </Link>

        <nav className="nav-desktop" aria-label="Primary">
          {[
            { id: "top", label: "Home", href: "/" },
            ...items.filter((item) => item.id !== "contact"),
          ].map((item) => (
            <Link
              prefetch={false}
              key={item.id}
              className="nav-link"
              href={item.href ?? `#${item.id}`}
              aria-current={path === item.href || path.startsWith(item.href + "/") ? "true" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <a className="talk" href="/contact">
            Let’s talk <ArrowUpRight />
          </a>
          <button
            type="button"
            className="icon-btn menu-toggle"
            onClick={openMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="sr-only">Menu</span>
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M3 8h18M8 16h13" />
            </svg>
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="mobile-menu"
        className="menu-dialog"
        aria-label="Site menu"
        onClose={() => setMenuOpen(false)}
      >
        <div className="menu-panel">
          <div className="menu-top">
            <span className="brand">
              <span className="brand-mark" aria-hidden="true">
                {shortName}
              </span>
              {name}
            </span>
            <ThemeToggle />
            <button type="button" className="icon-btn" onClick={closeMenu}>
              Close
            </button>
          </div>
          <nav aria-label="Mobile">
            <ul className="menu-list">
              <li>
                <Link href="/" onClick={closeMenu}>
                  Home
                </Link>
              </li>
              {items.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href ?? `#${item.id}`}
                    aria-current={path === item.href ? "true" : undefined}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              {resumeHref ? (
                <li>
                  <a href={resumeHref} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>
                    CV
                    <span className="sr-only"> (PDF, opens in a new tab)</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
