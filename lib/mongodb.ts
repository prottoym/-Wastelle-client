import { MongoClient } from "mongodb";

/**
 * Used only by Better Auth (server side of the Next.js app) to store users,
 * sessions and accounts. The MongoClient connects lazily, so importing this
 * file never fails at build time when MONGODB_URI is not set yet.
 */
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

export const mongoClient =
  globalForMongo._mongoClient ??
  new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017");

if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = mongoClient;
}

export const db = mongoClient.db(process.env.MONGODB_DB || undefined);
