"use client";
import { useEffect, useState } from "react";

type Item = { title: string; size: string; price: number; qty: number };
type Order = {
  _id: string; orderNo: string; name: string; phone: string; district: string;
  thana: string; address: string; items: Item[]; delivery: number; status: string; source?: string;
};

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch("/api/orders").then((r) => (r.ok ? r.json() : [])).then(setOrders);
  }, []);

  const change = (id: string, data: Partial<Order>) =>
    setOrders((list) => list.map((o) => (o._id === id ? { ...o, ...data } : o)));

  async function save(o: Order) {
    const res = await fetch(`/api/orders/${o._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(o),
    });
    alert(res.ok ? "Saved" : "Save failed");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Orders</h1>
      <div className="flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Name, phone or order no" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-40" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {["All", "Pending", "Confirmed", "Delivered", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {orders.filter((o) => (filter === "All" || o.status === filter) && `${o.name} ${o.phone} ${o.orderNo}`.toLowerCase().includes(q.trim().toLowerCase())).map((o) => (
        <div key={o._id} className="card space-y-2">
          <div className="flex justify-between"><b>{o.orderNo}</b><a href={`/receipt/${o._id}`} className="text-brand underline">Receipt</a></div>
          <p className="text-sm text-brand">Source: {o.source || "Direct"}</p>
          <p>{o.name}, {o.phone}<br />{o.address}, {o.thana}, {o.district}</p>
          {o.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="flex-1">{item.title} (Size {item.size}) × {item.qty}</span>
              <input type="number" className="input max-w-28" value={item.price}
                onChange={(e) => change(o._id, { items: o.items.map((x, n) => (n === i ? { ...x, price: +e.target.value } : x)) })} />
            </div>
          ))}
          <label className="flex items-center justify-end gap-3">
            Delivery
            <input type="number" className="input max-w-28" value={o.delivery}
              onChange={(e) => change(o._id, { delivery: +e.target.value })} />
          </label>
          <p className="text-right text-lg font-bold">
            Total: ৳{o.items.reduce((s, i) => s + i.price * i.qty, o.delivery)}
          </p>
          <div className="flex gap-3">
            <select className="input" value={o.status} onChange={(e) => change(o._id, { status: e.target.value })}>
              {["Pending", "Confirmed", "Delivered", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="btn" onClick={() => save(o)}>Save</button>
          </div>
        </div>
      ))}
    </div>
  );
}
