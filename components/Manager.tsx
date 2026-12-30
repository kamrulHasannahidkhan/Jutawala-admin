"use client";
import { useCallback, useEffect, useState } from "react";

type Row = Record<string, any>;

export default function Manager({ type, fields }: { type: string; fields: string[] }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [departments, setDepartments] = useState<Row[]>([]);
  const [form, setForm] = useState<Row>({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/${type}`);
    if (res.ok) setRows(await res.json());
  }, [type]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (type !== "products") return;
    fetch("/api/departments").then((r) => (r.ok ? r.json() : [])).then(setDepartments);
  }, [type]);

  async function upload(key: string, file?: File) {
    if (!file) return;
    setBusy(true);
    const data = new FormData();
    data.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: data });
    if (res.ok) {
      const { url } = await res.json();
      setForm((f) => ({ ...f, [key]: url }));
    } else alert("Upload failed");
    setBusy(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(form._id ? `/api/${type}/${form._id}` : `/api/${type}`, {
      method: form._id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) return alert("Save failed");
    setForm({});
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete?")) return;
    await fetch(`/api/${type}/${id}`, { method: "DELETE" });
    load();
  }

  const locked = type === "content" && rows.length > 0 && !form._id;
  const names = [...new Set([...departments.map((d) => d.title), form.category].filter(Boolean))];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold capitalize">{type}</h1>
      {!locked && (
        <form onSubmit={save} className="card grid gap-3">
          {fields.map((key) =>
            key === "label" ? (
              <select key={key} className="input" value={form[key] ?? ""}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
                <option value="">No label</option>
                <option>Exclusive</option>
                <option>Best Seller</option>
              </select>
            ) : key === "category" ? (
              <select key={key} className="input" value={form[key] ?? ""}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}>
                <option value="">Select department</option>
                {names.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            ) : key.toLowerCase().includes("image") ? (
              <label key={key} className="grid gap-1 capitalize">
                {key}
                <input type="file" accept="image/*" className="input" onChange={(e) => upload(key, e.target.files?.[0])} />
                {form[key] && <img src={form[key]} alt="" className="h-24 w-24 rounded object-cover" />}
              </label>
            ) : (
              <input key={key} className="input" value={form[key] ?? ""}
                placeholder={key === "sizes" ? "Size:stock, e.g. 39:5,40:0" : key}
                required={type === "products" && (key === "title" || key === "price")}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            )
          )}
          <button className="btn" disabled={busy}>{busy ? "Uploading..." : form._id ? "Update" : "Add"}</button>
        </form>
      )}
      {rows.map((row) => (
        <div key={row._id} className="card flex items-center gap-4">
          {(row.image || row.heroImage) && (
            <img src={row.image || row.heroImage} alt="" className="h-16 w-16 rounded object-cover" />
          )}
          <p className="flex-1 font-semibold">{row.title || row.heroTitle} {row.price && `৳${row.price}`}</p>
          <button onClick={() => setForm(row)}>Edit</button>
          <button onClick={() => remove(row._id)} className="text-brand">Delete</button>
        </div>
      ))}
    </div>
  );
}
