import { db } from "@/lib/db";
import { Order } from "@/lib/models";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { items, delivery, status } = await req.json();
  await db();
  const order = await Order.findByIdAndUpdate(
    (await params).id,
    { items, delivery, status },
    { returnDocument: "after" }
  );
  return Response.json(order);
}
