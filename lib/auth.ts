import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";

function sign(data: string) {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is missing");
  return createHmac("sha256", process.env.AUTH_SECRET).update(data).digest("hex");
}
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function hash(password: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export const verify = (password: string, saved: string) => same(hash(password, saved.split(":")[0]), saved);

export function token(id: string) {
  const data = `${id}.${Date.now() + 30 * 864e5}`;
  return `${data}.${sign(data)}`;
}

export function userId(req: Request) {
  const [id, exp, sig] = (req.headers.get("authorization") || "").replace("Bearer ", "").split(".");
  if (!sig || Number(exp) < Date.now() || !same(sig, sign(`${id}.${exp}`))) return "";
  return id;
}
