import { db } from "@/lib/db";
import { Counter, Order, Product } from "@/lib/models";

const zones: Record<string, number> = { dhaka: 70, suburban: 110, outside: 130 };

export async function GET() {
  await db();
  return Response.json(await Order.find().sort({ createdAt: -1 }));
}

export async function POST(req: Request) {
  const { name, phone, district, thana, address, zone, items, source } = await req.json();
  if (!name || !phone || !district || !thana || !address || !(zone in zones) || !items?.length)
    return Response.json({ error: "Fill all fields" }, { status: 400 });

  await db();
  const list = [];
  for (const i of items) {
    const p = await Product.findById(i.id);
    if (!p || !Number.isInteger(i.qty) || i.qty < 1)
      return Response.json({ error: "Invalid item" }, { status: 400 });
    list.push({ title: p.title, price: p.price, size: i.size, qty: i.qty });
  }

  const c = await Counter.findByIdAndUpdate("order", { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  const order = await Order.create({
    orderNo: `JW${1000000 + c.seq}`,
    name, phone, district, thana, address,
    items: list,
    delivery: zones[zone],
    source: String(source || "Direct").slice(0, 50),
  });
  return Response.json({ orderNo: order.orderNo }, { status: 201 });
}
