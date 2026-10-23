import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { env, features } from "@/lib/env";
import { isSignedIn } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isSignedIn()) redirect("/admin");

  return (
    <main id="main" className="admin-login container">
      <Link className="link" href="/">
        Back to the site
      </Link>
      <h1>Admin sign in</h1>
      {features.admin ? (
        <>
          {env.demoMode ? (
            <p className="admin-banner">Preview build: the password is &ldquo;demo&rdquo;.</p>
          ) : null}
          <LoginForm />
        </>
      ) : (
        <p className="admin-banner">
          The admin dashboard is turned off. Set ADMIN_PASSWORD and a SESSION_SECRET of at least 32
          characters in your environment variables, then redeploy.
        </p>
      )}
    </main>
  );
}
