import mongoose from "mongoose";
import { db } from "./db";

export async function limited(req: Request, name: string, max: number, minutes: number, who?: string) {
  await db();
  const ip = req.headers.get("x-nf-client-connection-ip") || "local";
  const slot = Math.floor(Date.now() / (minutes * 60000));
  const hits = mongoose.connection.collection<{ _id: string; n: number; at: Date }>("ratelimits");
  await hits.createIndex({ at: 1 }, { expireAfterSeconds: 86400 });
  const doc = await hits.findOneAndUpdate(
    { _id: `${name}:${who || ip}:${slot}` },
    { $inc: { n: 1 }, $setOnInsert: { at: new Date() } },
    { upsert: true, returnDocument: "after" }
  );
  return (doc?.n ?? 0) > max;
}
