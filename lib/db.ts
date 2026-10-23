import "server-only";
import { MongoClient, type Db } from "mongodb";
import { env } from "@/lib/env";

/**
 * One MongoClient per server instance. On Vercel, a warm function reuses it,
 * so each request does not open a new connection.
 */
const globalForMongo = globalThis as unknown as {
  mongoClient?: Promise<MongoClient>;
  mongoIndexes?: Promise<void>;
};

export async function getDb(): Promise<Db | null> {
  if (!env.mongoUri) return null;

  if (!globalForMongo.mongoClient) {
    const client = new MongoClient(env.mongoUri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    });
    globalForMongo.mongoClient = client.connect().catch((error: unknown) => {
      globalForMongo.mongoClient = undefined;
      throw error;
    });
  }

  const db = (await globalForMongo.mongoClient).db(env.mongoDb);

  globalForMongo.mongoIndexes ??= Promise.all([
    db.collection("messages").createIndex({ createdAt: -1 }),
    // Rate-limit events delete themselves after a day.
    db.collection("events").createIndex({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 }),
    db.collection("events").createIndex({ kind: 1, key: 1, at: -1 }),
  ]).then(() => undefined);
  await globalForMongo.mongoIndexes;

  return db;
}
