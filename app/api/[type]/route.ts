import { db } from "@/lib/db";
import { resources } from "@/lib/models";

type Ctx = { params: Promise<{ type: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const Item = resources[(await params).type];
  if (!Item) return Response.json({ error: "Not found" }, { status: 404 });
  await db();
  return Response.json(await Item.find().sort({ createdAt: -1 }));
}

export async function POST(req: Request, { params }: Ctx) {
  const Item = resources[(await params).type];
  if (!Item) return Response.json({ error: "Not found" }, { status: 404 });
  await db();
  return Response.json(await Item.create(await req.json()), { status: 201 });
}
