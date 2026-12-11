"use client";

import { useEffect, useState } from "react";

type Order = { id: string; full_name: string; phone: string; total: number; status: string; created_at: string };

const statuses = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","OUT_FOR_DELIVERY","DELIVERED","CANCELLED","REFUNDED"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    const response = await fetch(`/api/admin/orders?${params.toString()}`);
    if (response.ok) setOrders(await response.json());
  }

  useEffect(() => { void load(); }, []);

  async function updateStatus(id: string, nextStatus: string) {
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (response.ok) await load();
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">Operations</p>
        <h2 className="mt-1 font-display text-2xl text-ink">Orders</h2>
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input className="admin-input sm:max-w-md" placeholder="Search order or customer..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className="admin-input sm:w-48" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item}>{item}</option>)}
        </select>
        <button className="btn-dark" type="button" onClick={() => void load()}>Filter</button>
      </div>
      <div className="overflow-x-auto border border-line/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Phone</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th></tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-line/10">
                <td className="px-5 py-4 font-medium">{order.id}</td>
                <td className="px-5 py-4">{order.full_name}</td>
                <td className="px-5 py-4">{order.phone}</td>
                <td className="px-5 py-4">KES {order.total.toLocaleString()}</td>
                <td className="px-5 py-4">
                  <select className="border border-line/20 bg-white px-2 py-2" value={order.status} onChange={(event) => void updateStatus(order.id, event.target.value)}>
                    {statuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style jsx global>{`
        .admin-input { width: 100%; border: 1px solid rgba(37,49,64,.20); padding: .75rem .9rem; outline: none; background: white; }
        .admin-input:focus { border-color: #1683FF; }
      `}</style>
    </div>
  );
}
