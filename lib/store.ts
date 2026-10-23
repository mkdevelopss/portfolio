import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { ProjectStatus } from "@/data/types";

export interface StoredMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
  emailed: boolean;
  sample?: boolean;
}

export interface ProjectOverride {
  hidden?: boolean;
  featured?: boolean;
  status?: ProjectStatus;
  summary?: string;
}

export interface SiteSettings {
  /** Repo names to pin first in the GitHub section. */
  pinnedRepos: string[];
  /** Repo names to leave out of the GitHub section. */
  hiddenRepos: string[];
  projects: Record<string, ProjectOverride>;
}

const emptySettings: SiteSettings = { pinnedRepos: [], hiddenRepos: [], projects: {} };

/**
 * Without MONGODB_URI the site keeps data in this process's memory. That is
 * only for local development and the preview: it resets on every restart.
 */
const memory = globalThis as unknown as {
  demoMessages?: StoredMessage[];
  demoSettings?: SiteSettings;
  demoEvents?: { kind: string; key: string; at: number }[];
};

function demoMessages(): StoredMessage[] {
  memory.demoMessages ??= [
    {
      id: "sample-1",
      name: "Sample visitor",
      email: "visitor@example.com",
      message:
        "This is a sample message so the dashboard has something to show. Real messages appear here once the database is connected.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      read: false,
      emailed: false,
      sample: true,
    },
    {
      id: "sample-2",
      name: "Second sample",
      email: "another@example.com",
      message: "Another sample message, already marked as read.",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
      read: true,
      emailed: false,
      sample: true,
    },
  ];
  return memory.demoMessages;
}

interface MessageDoc {
  _id: ObjectId;
  name: string;
  email: string;
  message: string;
  createdAt: Date;
  read: boolean;
  emailed: boolean;
  ipHash: string;
}

export function storageMode(): "database" | "memory" {
  return process.env.MONGODB_URI ? "database" : "memory";
}

export async function saveMessage(input: {
  name: string;
  email: string;
  message: string;
  ipHash: string;
}): Promise<string> {
  const db = await getDb();
  if (!db) {
    const id = `demo-${Date.now()}`;
    demoMessages().unshift({
      id,
      name: input.name,
      email: input.email,
      message: input.message,
      createdAt: new Date().toISOString(),
      read: false,
      emailed: false,
    });
    return id;
  }
  const result = await db.collection<Omit<MessageDoc, "_id">>("messages").insertOne({
    ...input,
    createdAt: new Date(),
    read: false,
    emailed: false,
  });
  return result.insertedId.toString();
}

export async function markEmailed(id: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    const found = demoMessages().find((m) => m.id === id);
    if (found) found.emailed = true;
    return;
  }
  if (!ObjectId.isValid(id)) return;
  await db.collection("messages").updateOne({ _id: new ObjectId(id) }, { $set: { emailed: true } });
}

export async function listMessages(limit = 100): Promise<StoredMessage[]> {
  const db = await getDb();
  if (!db) return [...demoMessages()];
  const docs = await db
    .collection<MessageDoc>("messages")
    .find({}, { projection: { ipHash: 0 } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
  return docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    message: doc.message,
    createdAt: doc.createdAt.toISOString(),
    read: doc.read,
    emailed: doc.emailed,
  }));
}

export async function setMessageRead(id: string, read: boolean): Promise<void> {
  const db = await getDb();
  if (!db) {
    const found = demoMessages().find((m) => m.id === id);
    if (found) found.read = read;
    return;
  }
  if (!ObjectId.isValid(id)) return;
  await db.collection("messages").updateOne({ _id: new ObjectId(id) }, { $set: { read } });
}

export async function deleteMessage(id: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    memory.demoMessages = demoMessages().filter((m) => m.id !== id);
    return;
  }
  if (!ObjectId.isValid(id)) return;
  await db.collection("messages").deleteOne({ _id: new ObjectId(id) });
}

export async function getSettings(): Promise<SiteSettings> {
  try {
    const db = await getDb();
    if (!db) return structuredClone(memory.demoSettings ?? emptySettings);
    const doc = await db
      .collection<{ _id: string } & SiteSettings>("settings")
      .findOne({ _id: "site" });
    if (!doc) return structuredClone(emptySettings);
    return {
      pinnedRepos: doc.pinnedRepos ?? [],
      hiddenRepos: doc.hiddenRepos ?? [],
      projects: doc.projects ?? {},
    };
  } catch (error) {
    // The public page must still render if the database is unreachable.
    console.error("Could not load settings", error);
    return structuredClone(emptySettings);
  }
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const db = await getDb();
  if (!db) {
    memory.demoSettings = structuredClone(settings);
    return;
  }
  await db
    .collection<{ _id: string } & SiteSettings>("settings")
    .updateOne({ _id: "site" }, { $set: settings }, { upsert: true });
}

/**
 * Counts an event and reports whether the caller is still under the limit.
 * Used for the contact form, the AI chat and admin sign-in attempts.
 */
export async function hitRateLimit(
  kind: string,
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const since = Date.now() - windowMs;
  const db = await getDb();
  if (!db) {
    memory.demoEvents = (memory.demoEvents ?? []).filter((e) => e.at > since);
    const count = memory.demoEvents.filter((e) => e.kind === kind && e.key === key).length;
    if (count >= limit) return false;
    memory.demoEvents.push({ kind, key, at: Date.now() });
    return true;
  }
  const events = db.collection("events");
  const count = await events.countDocuments({ kind, key, at: { $gt: new Date(since) } });
  if (count >= limit) return false;
  await events.insertOne({ kind, key, at: new Date() });
  return true;
}
