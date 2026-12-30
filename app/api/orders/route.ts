import { userId } from "@/lib/auth";
import { Customer } from "@/lib/customer";
import { limited } from "@/lib/limit";
import { db } from "@/lib/db";
import { Counter, Order, Product } from "@/lib/models";

const zones: Record<string, number> = { dhaka: 70, suburban: 110, outside: 130 };
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function GET() {
  await db();
  return Response.json(await Order.find().sort({ createdAt: -1 }));
}

export async function POST(req: Request) {
  const { name, phone, district, thana, address, zone, items, source } = await req.json();
  if (!name || !phone || !district || !thana || !address || !(zone in zones) || !items?.length)
    return fail("Fill all fields");
  if (
    [name, district, thana, address].some((v) => typeof v !== "string" || v.length > 200) ||
    !/^01[3-9]\d{8}$/.test(phone) ||
    !Array.isArray(items) || items.length > 20 ||
    items.some((i: any) => !i || typeof i.id !== "string" || i.qty > 10)
  ) return fail("Invalid order");
  if (await limited(req, "order", 10, 60)) return fail("Too many orders, please call us", 429);

  await db();
  const list: any[] = [];
  const stock = new Map<string, { old: string; rows: string[][] }>();

  for (const i of items) {
    const p = await Product.findById(i.id);
    if (!p || !Number.isInteger(i.qty) || i.qty < 1) return fail("Invalid item");

    if (p.sizes) {
      const entry: { old: string; rows: string[][] } = stock.get(i.id) || {
        old: p.sizes,
        rows: p.sizes.split(",").map((s: string) => s.split(":").map((x) => x.trim())),
      };
      const row = entry.rows.find((r) => r[0] === i.size);
      if (!row) return fail(`Select a valid size for ${p.title}`);
      if (row[1] !== undefined) {
        if (Number(row[1]) < i.qty) return fail(`${p.title} size ${i.size}: only ${Number(row[1])} left`);
        row[1] = String(Number(row[1]) - i.qty);
      }
      stock.set(i.id, entry);
    }
    list.push({ title: p.title, price: p.price, size: i.size, qty: i.qty, productId: i.id });
  }

  const done: { id: string; old: string; next: string }[] = [];
  const restore = async () => {
    for (const d of done) await Product.updateOne({ _id: d.id, sizes: d.next }, { sizes: d.old });
  };

  try {
    for (const [id, entry] of stock) {
      const next = entry.rows.map((r) => r.join(":")).join(",");
      if (next === entry.old) continue;
      const r = await Product.updateOne({ _id: id, sizes: entry.old }, { sizes: next });
      if (!r.modifiedCount) {
        await restore();
        return fail("Stock changed, please try again", 409);
      }
      done.push({ id, old: entry.old, next });
    }

    const c = await Counter.findByIdAndUpdate("order", { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
    const order = await Order.create({
      orderNo: `JW${1000000 + c.seq}`,
      name, phone, district, thana, address,
      items: list,
      delivery: zones[zone],
      customer: userId(req),
      source: String(source || "Direct").slice(0, 50),
    });
    if (order.customer) await Customer.updateOne({ _id: order.customer }, { district, thana, address });
    return Response.json({ orderNo: order.orderNo }, { status: 201 });
  } catch (err) {
    await restore();
    throw err;
  }
}
