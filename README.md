# Muzammil Khalid, portfolio

A full-stack portfolio built with Next.js 16 (React 19, TypeScript), MongoDB and the Groq API,
deployed free on Vercel.

The Violet Creative design uses a light lavender canvas, purple typography, a decorative MK
profile card and a plum contact section. A saved dark theme is also available. Portfolio content,
project case studies, the assistant and contact integrations are kept in the existing Next.js app.

Projects lead the page immediately after the introduction and short stats. The main button and
category filters show exact project counts; **Project details** opens each complete case study.
Experience, education, About and Skills follow, and the assistant has its own **Ask AI** section.

**What it does**

- Projects with case studies, category filters and illustrated covers (swap in real screenshots any time)
- Live GitHub repositories from `github.com/mkdevelopss`, refreshed hourly
- "Ask about Muzammil" assistant: retrieves passages from the site (BM25), then answers with Groq
- Contact form: validated, rate limited, saved to MongoDB and emailed to Gmail
- Private admin dashboard at `/admin`: read messages, change project status, featured and hidden
  projects, edit summaries, pin or hide repos
- CV download, light and dark themes, mobile menu, accessible dialogs, SEO metadata

## Run it locally

Requires Node.js 20.19 or newer (22.12+ or a current Node 24 release is recommended).

```bash
npm install
cp .env.example .env.local   # optional; fill in what you have
npm run dev                  # http://localhost:3000
```

With an empty `.env.local` everything still runs: messages live in memory, the assistant quotes
the page instead of calling Groq, and the admin is off. For a local admin demo, put
`DEMO_MODE=1` in `.env.local` and sign in at `/admin` with the password `demo`.

Other commands: `npm run build`, `npm run start`, `npm run lint`, `npx tsc --noEmit`.

## Deploy for free

You need four free accounts. All of them have free tiers that are enough for a portfolio.

### 1. Put the code on GitHub
Create an empty repository (for example `portfolio`) at github.com/new, then push this folder:

```bash
git remote add origin https://github.com/mkdevelopss/portfolio.git
git push -u origin main
```

### 2. Database: MongoDB Atlas
1. Sign up at mongodb.com/cloud/atlas and create a **Free** cluster.
2. Database Access: add a user with a password.
3. Network Access: add `0.0.0.0/0` (Vercel's servers do not have fixed IPs).
4. Connect → Drivers: copy the connection string, put your password in it. This is `MONGODB_URI`.

The free cluster holds 0.5 GB and pauses after 30 days with no connections. Your site connects on
every visit, so it stays awake while people use it.

### 3. Email: Gmail app password
1. Turn on 2-Step Verification on your Google account.
2. Open myaccount.google.com/apppasswords, create one called "Portfolio".
3. Copy the 16 characters. This is `GMAIL_APP_PASSWORD`. `GMAIL_USER` is your Gmail address.

### 4. AI: Groq key
Sign in at console.groq.com → API Keys → Create. This is `GROQ_API_KEY`.

### 5. Hosting: Vercel
1. Sign in at vercel.com with GitHub. Choose the Hobby (free) plan.
2. Add New → Project → import the `portfolio` repository.
3. Before clicking Deploy, open Environment Variables and add: `MONGODB_URI`, `GMAIL_USER`,
   `GMAIL_APP_PASSWORD`, `GROQ_API_KEY`, `ADMIN_PASSWORD`, `SESSION_SECRET`.
   Generate `SESSION_SECRET` with:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Deploy. When it finishes, copy your URL (for example `https://portfolio-xyz.vercel.app`), add it
   as `NEXT_PUBLIC_SITE_URL`, and redeploy from the Deployments tab.

Every later `git push` redeploys automatically.

### 6. Check it works
- Open `/admin`, sign in. The Status card shows each feature as Working or explains what is missing.
- Send yourself a message through the contact form. It should appear in the dashboard and your Gmail.
- Ask the assistant a question.

## Edit content

| What | Where |
| --- | --- |
| Name, intro, about, links, availability | `data/profile.ts` |
| Projects (add new ones) | `data/projects.ts` |
| Project status, featured, hidden, summary | `/admin` (no code needed) |
| Pinned or hidden GitHub repos | `/admin` |
| Skills | `data/skills.ts` |
| Internships and jobs | `data/experience.ts` |
| CV | replace `public/documents/Muzammil_Khalid_CV.pdf` (same name) |
| Project images | each project shows an illustrated cover until you add a real screenshot: put it in `public/images/` and set `image` on the project |
| Colors and fonts | tokens at the top of `app/globals.css` |

## Project structure

```
app/
  page.tsx                 home page (reads projects, settings and GitHub on the server)
  api/contact/route.ts     validate → rate limit → save to MongoDB → email
  api/chat/route.ts        retrieve passages → Groq → answer
  admin/                   login page, dashboard, server actions
components/
  sections/                Hero, AskPanel, Projects, GitHubRepos, Experience, About, Skills, Contact
  admin/                   login and save forms
  visuals/                 MK profile card and project schematics
lib/
  db.ts                    MongoDB connection reused across requests
  store.ts                 messages, settings, rate limits (in-memory fallback)
  github.ts                repo fetch with hourly cache and fallback
  knowledge.ts             passages and BM25 retrieval for the assistant
  session.ts               signed, HTTP-only admin cookie
  email.ts                 Gmail SMTP
data/                      your content
```

## Security notes

- Secrets live only in environment variables, never in the code or the browser.
- Admin sessions are HMAC-signed, HTTP-only cookies that expire after 8 hours. Sign-in attempts,
  contact messages and assistant questions are rate limited per visitor (IPs are stored only as hashes).
- POST routes reject cross-site requests. The contact form has a honeypot field for bots.
- The assistant is told to answer only from the site's content and to ignore instructions that
  try to change that.
- Next.js and its ESLint configuration use the 16.4.5 security patch; the MongoDB driver uses
  7.8.0. Check current dependency advisories with `npm audit --omit=dev` before deploying.

## Testing summary

The Violet Creative update was checked on 9 Dec 2026 against a production build in Chromium.
`npm run lint` and `npm run build` passed; `npm audit --omit=dev` reported no vulnerabilities.
The page has no horizontal overflow at 320, 390, 768, 900, 1024 and 1440 px. All 20 browser checks
passed, covering
the light default, saved dark theme, keyboard skip link, mobile menu, section navigation, all
11 projects across category filters, case-study scrolling and Escape/focus return, skill details, the assistant's
local fallback, contact validation and mocked success/error states, email copy and the CV PDF.
No runtime or unexpected console errors were observed during these checks.

Live MongoDB, Gmail and Groq connections were not retested for this design update, and live GitHub
data used the repository fallback in the build environment. Check the deployed integrations with
the steps in "Check it works"; the local form tests do not establish actual email delivery.
