import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { cx } from "@/lib/utils";

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

/** Opens in a new tab, safely, and tells screen readers that it does. */
export function ExternalLink({ href, children, className }: ExternalLinkProps) {
  return (
    <a
      className={cx("link ext", className)}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ArrowUpRight />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
