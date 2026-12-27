"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Receipt() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [shop, setShop] = useState<any>({});
  const [admin, setAdmin] = useState(false);
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    fetch("/api/orders").then((r) => r.json()).then((list) => setOrder(list.find((o: any) => o._id === id)));
    fetch("/api/content").then((r) => r.json()).then((list) => setShop(list[0] || {}));
  }, [id]);

  if (!order) return <p>Loading...</p>;

  const subtotal = order.items.reduce((s: number, i: any) => s + i.price * i.qty, 0);
  const total = subtotal + order.delivery;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <button className="btn" onClick={() => window.print()}>Print / Save PDF</button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={admin} onChange={(e) => setAdmin(e.target.checked)} /> Admin copy
        </label>
        {admin && (
          <input type="number" min={0} max={total} placeholder="Discount" className="input max-w-32"
            onChange={(e) => setDiscount(Math.min(total, Math.max(0, +e.target.value)))} />
        )}
      </div>

      <div className="space-y-4 rounded-xl border border-gray-200 p-6 [print-color-adjust:exact]">
        <div className="flex items-center justify-between">
          <img src="/logo.jpg" alt="Jutawala" className="h-24 w-24 object-contain" />
          <div className="text-right text-sm">
            <p>{shop.address}</p>
            <p>{shop.phone}</p>
          </div>
        </div>
        <div className="rounded-lg bg-navy p-3 text-center text-white">
          <h1 className="text-xl font-bold">{admin ? "ADMIN COPY" : "ORDER CONFIRMED"}</h1>
          <p>{order.orderNo} · {new Date(order.createdAt).toLocaleDateString("en-GB")}</p>
        </div>
        <div>
          <b>Delivery Address</b>
          <p>{order.name}, {order.phone}</p>
          <p>{order.address}, {order.thana}, {order.district}</p>
        </div>
        <table className="w-full text-left">
          <thead className="border-b-2 border-brand">
            <tr><th>Item</th><th>Size</th><th>Qty</th><th className="text-right">Price</th></tr>
          </thead>
          <tbody>
            {order.items.map((i: any, n: number) => (
              <tr key={n} className="border-b border-gray-200">
                <td className="py-2">{i.title}</td>
                <td>{i.size || "-"}</td>
                <td>{i.qty}</td>
                <td className="text-right">৳{i.price * i.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="text-right">
          <p>Subtotal: ৳{subtotal}</p>
          <p>Delivery: ৳{order.delivery}</p>
          <p className="text-lg font-bold">Total: ৳{total}</p>
          {admin && (
            <>
              <p>Discount: ৳{discount}</p>
              <p className="text-xl font-bold text-brand">Final: ৳{total - discount}</p>
            </>
          )}
          <p className="mt-2">Payment: Cash on Delivery</p>
        </div>
      </div>
    </div>
  );
}
