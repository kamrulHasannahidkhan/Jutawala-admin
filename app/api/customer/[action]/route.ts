import { hash, token, userId, verify } from "@/lib/auth";
import { Customer } from "@/lib/customer";
import { limited } from "@/lib/limit";
import { db } from "@/lib/db";
import { Order, Product } from "@/lib/models";

type Ctx = { params: Promise<{ action: string }> };
const fail = (error: string, status = 400) => Response.json({ error }, { status });
const text = (v: unknown) => String(v ?? "").trim();

export async function GET(req: Request) {
  await db();
  const id = userId(req);
  const user = id && (await Customer.findById(id).select("-password"));
  if (!user) return fail("Please sign in", 401);
  return Response.json({ user, orders: await Order.find({ customer: id }).sort({ createdAt: -1 }) });
}

export async function POST(req: Request, { params }: Ctx) {
  const { action } = await params;
  const body = await req.json();
  await db();

  if (action === "signup" && (await limited(req, "signup", 10, 60)))
    return fail("Too many attempts, try later", 429);
  if (action === "login" && ((await limited(req, "login", 20, 15)) ||
    (await limited(req, "login-account", 10, 15, text(body.login).toLowerCase()))))
    return fail("Too many attempts, try again in 15 minutes", 429);

  if (action === "signup") {
    const name = text(body.name), phone = text(body.phone), email = text(body.email).toLowerCase();
    const password = String(body.password || "");
    if (!name) return fail("Enter your name");
    if (!/^01[3-9]\d{8}$/.test(phone)) return fail("Enter a valid 11-digit mobile number");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Enter a valid email");
    if (password.length < 8) return fail("Password needs 8 characters or more");
    await Customer.init();
    try {
      const user = await Customer.create({ name, phone, email, password: hash(password) });
      return Response.json({ token: token(user.id) });
    } catch (err: any) {
      if (err.code === 11000) return fail("This number or email already has an account");
      throw err;
    }
  }

  if (action === "login") {
    const login = text(body.login).toLowerCase();
    const user = await Customer.findOne({ $or: [{ phone: login }, { email: login }] });
    if (!user || !verify(String(body.password || ""), user.password)) return fail("Wrong login or password", 401);
    return Response.json({ token: token(user.id) });
  }

  if (action === "cancel") {
    const id = userId(req);
    if (!id) return fail("Please sign in", 401);
    const order = await Order.findOneAndUpdate(
      { _id: text(body.id), customer: id, status: "Pending" },
      { status: "Cancelled" },
      { returnDocument: "after" }
    );
    if (!order) return fail("Only pending orders can be changed");

    for (const item of order.items) {
      for (let tries = 0; tries < 3 && item.productId; tries++) {
        const p = await Product.findById(item.productId);
        if (!p?.sizes) break;
        const next = p.sizes.split(",").map((s: string) => {
          const [size, qty] = s.split(":").map((x) => x.trim());
          return size === item.size && qty !== undefined ? `${size}:${Number(qty) + item.qty}` : s;
        }).join(",");
        if (next === p.sizes) break;
        const r = await Product.updateOne({ _id: p._id, sizes: p.sizes }, { sizes: next });
        if (r.modifiedCount) break;
      }
    }
    return Response.json({ ok: true });
  }

  return fail("Not found", 404);
}

export async function PUT(req: Request) {
  const id = userId(req);
  if (!id) return fail("Please sign in", 401);
  const body = await req.json();
  await db();
  await Customer.findByIdAndUpdate(id, {
    name: text(body.name),
    district: text(body.district),
    thana: text(body.thana),
    address: text(body.address),
  });
  return Response.json({ ok: true });
}
