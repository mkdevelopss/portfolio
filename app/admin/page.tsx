import { TrafficReport } from "@/components/admin/TrafficReport";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SaveForm } from "@/components/admin/SaveForm";
import { projects as baseProjects, statusLabels } from "@/data/projects";
import type { ProjectStatus } from "@/data/types";
import { features } from "@/lib/env";
import { getRepos } from "@/lib/github";
import { isSignedIn } from "@/lib/session";
import { getSettings, listMessages, storageMode } from "@/lib/store";
import { logout, refreshGithub, removeMessage, saveProjects, saveRepos, toggleRead } from "./actions";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Karachi",
});

export default async function AdminPage() {
  if (!(await isSignedIn())) redirect("/admin/login");

  const [messages, settings, repoResult] = await Promise.all([listMessages(), getSettings(), getRepos()]);
  const unread = messages.filter((m) => !m.read).length;
  const memory = storageMode() === "memory";

  const checks = [
    { label: "Database", on: features.database, off: "Not connected. Data is kept in memory and resets." },
    { label: "Email to Gmail", on: features.email, off: "Not set up. Uses direct email links." },
    { label: "AI assistant", on: features.ai, off: "Local project search and intent model active. Groq is optional." },
    { label: "GitHub", on: repoResult.source === "live", off: "Could not reach GitHub. Showing the fallback list." },
  ];

  return (
    <main id="main" className="container admin-main">
      <header className="admin-head">
        <div>
          <p className="label">Portfolio admin</p>
          <h1>Dashboard</h1>
        </div>
        <div className="row-actions">
          <Link className="btn btn-secondary" href="/">
            View site
          </Link>
          <form action={logout}>
            <button type="submit" className="btn btn-secondary">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <TrafficReport />
      {memory ? (
        <p className="admin-banner">
          Visitors can email you directly. Inbox and editing tools need persistent storage.
        </p>
      ) : null}

      <section className="admin-card" aria-labelledby="status-title">
        <h2 id="status-title">Status</h2>
        <ul className="admin-checks">
          {checks.map((c) => (
            <li key={c.label} data-on={c.on}>
              <span className="admin-check-label">{c.label}</span>
              <span>{c.on ? "Working" : c.off}</span>
            </li>
          ))}
        </ul>
      </section>

      {!memory && <>
      <section className="admin-card" aria-labelledby="messages-title">
        <div className="admin-card-head">
          <h2 id="messages-title">Messages</h2>
          <span className="label">
            {messages.length} total, {unread} unread
          </span>
        </div>
        {messages.length === 0 ? (
          <p className="empty-state">No messages yet. They appear here when someone uses the contact form.</p>
        ) : (
          <ul className="admin-messages">
            {messages.map((m) => (
              <li key={m.id} data-read={m.read}>
                <div className="admin-msg-meta">
                  <strong>{m.name}</strong>
                  <a className="link" href={`mailto:${m.email}`}>
                    {m.email}
                  </a>
                  <span className="label">{dateFormat.format(new Date(m.createdAt))}</span>
                  {!m.read ? <span className="status" data-status="in-progress">New</span> : null}
                  {m.sample ? <span className="badge">Sample</span> : null}
                  {m.emailed ? <span className="badge">Emailed</span> : null}
                </div>
                <p className="admin-msg-body">{m.message}</p>
                <div className="row-actions">
                  <form action={toggleRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="read" value={String(!m.read)} />
                    <button type="submit" className="chip">
                      {m.read ? "Mark unread" : "Mark read"}
                    </button>
                  </form>
                  <form action={removeMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className="chip chip-danger">
                      Delete
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="admin-card" aria-labelledby="projects-admin-title">
        <h2 id="projects-admin-title">Projects</h2>
        <p className="admin-help">
          Change status, choose what is featured, hide projects or rewrite a summary. Saving updates
          the live site. To add a new project, edit data/projects.ts.
        </p>
        <SaveForm action={saveProjects} submitLabel="Save projects">
          <div className="admin-projects">
            {baseProjects.map((p) => {
              const o = settings.projects[p.slug] ?? {};
              const status: ProjectStatus = o.status ?? p.status;
              return (
                <fieldset key={p.slug} className="admin-project">
                  <legend>{p.title}</legend>
                  <div className="admin-project-row">
                    <div className="field">
                      <label htmlFor={`status-${p.slug}`}>Status</label>
                      <select id={`status-${p.slug}`} name={`status:${p.slug}`} defaultValue={status}>
                        {(Object.keys(statusLabels) as ProjectStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {statusLabels[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="admin-toggle">
                      <input type="checkbox" name={`featured:${p.slug}`} defaultChecked={o.featured ?? p.featured} />
                      Featured
                    </label>
                    <label className="admin-toggle">
                      <input type="checkbox" name={`hidden:${p.slug}`} defaultChecked={o.hidden ?? false} />
                      Hidden
                    </label>
                  </div>
                  <div className="field">
                    <label htmlFor={`summary-${p.slug}`}>Summary</label>
                    <textarea
                      id={`summary-${p.slug}`}
                      name={`summary:${p.slug}`}
                      defaultValue={o.summary ?? p.summary}
                      maxLength={600}
                      rows={3}
                    />
                  </div>
                </fieldset>
              );
            })}
          </div>
        </SaveForm>
      </section>

      </>}
      <section className="admin-card" aria-labelledby="repos-admin-title">
        <div className="admin-card-head">
          <h2 id="repos-admin-title">GitHub repositories</h2>
          <form action={refreshGithub}>
            <button type="submit" className="chip">
              Refresh from GitHub
            </button>
          </form>
        </div>
        {!memory && <>
        <p className="admin-help">
          Pinned repos show first on the site. Hidden repos are left out. The list refreshes from
          GitHub every hour.
        </p>
        <SaveForm action={saveRepos} submitLabel="Save repositories">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Repository</th>
                  <th scope="col">Pin</th>
                  <th scope="col">Hide</th>
                </tr>
              </thead>
              <tbody>
                {repoResult.repos.map((r) => (
                  <tr key={r.name}>
                    <td>
                      <input type="hidden" name="repo" value={r.name} />
                      <a className="link" href={r.url} target="_blank" rel="noopener noreferrer">
                        {r.name}
                      </a>
                      {r.description ? <span className="admin-repo-desc">{r.description}</span> : null}
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        name={`pin:${r.name}`}
                        aria-label={`Pin ${r.name}`}
                        defaultChecked={settings.pinnedRepos.includes(r.name)}
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        name={`hide:${r.name}`}
                        aria-label={`Hide ${r.name}`}
                        defaultChecked={settings.hiddenRepos.includes(r.name)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SaveForm>
        </>}
      </section>
    </main>
  );
}
