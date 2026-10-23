import "server-only";

/**
 * All server configuration in one place. Every value is optional so the site
 * still runs locally; features without their keys fall back to demo behavior.
 */
export const env = {
  mongoUri: process.env.MONGODB_URI ?? "",
  mongoDb: process.env.MONGODB_DB || "portfolio",
  githubUser: process.env.GITHUB_USERNAME || "mkdevelopss",
  githubToken: process.env.GITHUB_TOKEN ?? "",
  groqKey: process.env.GROQ_API_KEY ?? "",
  groqModel: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
  gmailUser: process.env.GMAIL_USER ?? "",
  gmailAppPassword: (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, ""),
  contactTo: process.env.CONTACT_TO_EMAIL ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  sessionSecret: process.env.SESSION_SECRET ?? "",
  /** Preview builds only: lets anyone sign in to the admin with the password "demo". */
  demoMode: process.env.DEMO_MODE === "1",
};

export const features = {
  database: Boolean(env.mongoUri),
  email: Boolean(env.gmailUser && env.gmailAppPassword),
  ai: Boolean(env.groqKey),
  admin: Boolean(env.adminPassword && env.sessionSecret.length >= 32) || env.demoMode,
};
