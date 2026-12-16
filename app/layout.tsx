import { Assistant } from "@/components/sections/Assistant";
import { Traffic } from "@/components/experience/Traffic";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/ibm-plex-sans/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";
import "./violet-pro.css";
import "./project-discovery.css";
import "./contact-enhancements.css";
import "./experience.css";
import "./orbit.css";
import "./studio.css";
import "./desk.css";
import { profile } from "@/data/profile";
import { getSiteUrl, isHttpUrl } from "@/lib/utils";

const siteUrl = getSiteUrl();
const description = `${profile.intro}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl ?? "http://localhost:3000"),
  title: {
    default: `${profile.name} | ${profile.title}`,
    template: `%s | ${profile.name}`,
  },
  description,
  applicationName: "Muzammil Khalid Portfolio",
  category: "technology",
  keywords: ["Muzammil Khalid", "AI developer", "Full stack developer", "Machine learning", "Software engineering", "PyTorch", "FastAPI", "Lahore"],
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    type: "website",
    title: `${profile.name} | ${profile.title}`,
    description,
    siteName: profile.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} | ${profile.title}`,
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#07080e",
};

/** Sets a saved theme before first paint so there is no flash of the wrong one. */
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}`;

function personJsonLd() {
  const sameAs = [profile.links.github, profile.links.linkedin].filter(isHttpUrl);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    description: profile.intro,
  };
  if (siteUrl) data.url = siteUrl;
  if (sameAs.length > 0) data.sameAs = sameAs;
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: personJsonLd() }}
        />
      </head>
      <body><Traffic />{children}<Assistant name={profile.name}/></body>
    </html>
  );
}
