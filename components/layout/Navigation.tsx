import { Header, type NavItem } from "./Header";
import { profile } from "@/data/profile";
import { resolveResume } from "@/lib/resume";
export const pages: NavItem[] = ["Projects", "Cinema", "Lab", "About", "Services", "Contact"].map(
  (label) => ({
    id: label.toLowerCase(),
    label,
    href: "/" + label.toLowerCase(),
  }),
);
export function Navigation() {
  return (
    <Header
      items={pages}
      name={profile.name}
      shortName={profile.shortName}
      resumeHref={resolveResume()}
    />
  );
}
