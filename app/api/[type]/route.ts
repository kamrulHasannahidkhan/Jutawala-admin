import { db } from "@/lib/db";
import { resources } from "@/lib/models";

type Ctx = { params: Promise<{ type: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const Item = resources[(await params).type];
  if (!Item) return Response.json({ error: "Not found" }, { status: 404 });
  await db();
  const shop = new URL(req.url).searchParams.has("shop");
  return Response.json(
    await Item.find().sort({ createdAt: -1 }),
    shop ? { headers: { "Netlify-CDN-Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } } : undefined
  );
}

export async function POST(req: Request, { params }: Ctx) {
  const Item = resources[(await params).type];
  if (!Item) return Response.json({ error: "Not found" }, { status: 404 });
  await db();
  return Response.json(await Item.create(await req.json()), { status: 201 });
}
