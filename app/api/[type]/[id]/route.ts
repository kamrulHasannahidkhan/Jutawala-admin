import { db } from "@/lib/db";
import { resources } from "@/lib/models";

type Ctx = { params: Promise<{ type: string; id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const { type, id } = await params;
  const Item = resources[type];
  if (!Item) return Response.json({ error: "Not found" }, { status: 404 });
  await db();
  return Response.json(
    await Item.findByIdAndUpdate(id, await req.json(), { returnDocument: "after", runValidators: true })
  );
}

export async function DELETE(_: Request, { params }: Ctx) {
  const { type, id } = await params;
  const Item = resources[type];
  if (!Item) return Response.json({ error: "Not found" }, { status: 404 });
  await db();
  await Item.findByIdAndDelete(id);
  return Response.json({ ok: true });
}
