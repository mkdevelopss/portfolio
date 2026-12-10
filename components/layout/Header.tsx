"use client";

import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export interface NavItem {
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
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const idKey = items.map((item) => item.id).join(",");

  // Marks the nav link for the section under the middle of the viewport.
  useEffect(() => {
    const ids = ["top", ...idKey.split(",")];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    let observer: IntersectionObserver;
    let resizeFrame = 0;
    function observeSections() {
      observer?.disconnect();
      // Percentage root margins resolve against width, so use viewport-height pixels.
      const top = Math.round(window.innerHeight * 0.4);
      const bottom = Math.round(window.innerHeight * 0.55);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) setActive(entry.target.id);
          }
        },
        { rootMargin: `-${top}px 0px -${bottom}px 0px` },
      );
      elements.forEach((el) => observer.observe(el));
    }
    function onResize() {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(observeSections);
    }
    observeSections();
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", onResize);
    };
  }, [idKey]);

  // Closes the full-screen menu if the window grows past the mobile layout.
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
        <a className="brand" href="#top" aria-label={`${name}, back to top`}>
          <span className="brand-mark" aria-hidden="true">
            {shortName}
          </span>
          <span aria-hidden="true">{name}</span>
        </a>

        <nav className="nav-desktop" aria-label="Primary">
          {items.map((item) => (
            <a
              key={item.id}
              className="nav-link"
              href={`#${item.id}`}
              aria-current={active === item.id ? "true" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {resumeHref ? (
            <a className="btn btn-secondary header-cv" href={resumeHref} target="_blank" rel="noopener noreferrer">
              CV
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          ) : null}
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn menu-toggle"
            onClick={openMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            Menu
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
            <button type="button" className="icon-btn" onClick={closeMenu}>
              Close
            </button>
          </div>
          <nav aria-label="Mobile">
            <ul className="menu-list">
              {items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active === item.id ? "true" : undefined}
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
