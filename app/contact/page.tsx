import { Navigation } from "@/components/layout/Navigation";
import { Contact } from "@/components/sections/Contact";
import { resolveResume } from "@/lib/resume";
export const metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function ContactPage() {
  return (
    <>
      <Navigation />
      <main className="vp-main">
        <h1 className="sr-only">Contact Muzammil Khalid</h1>
        <Contact resumeHref={resolveResume()} />
      </main>
    </>
  );
}
