"use client";

import { useEffect, useState } from "react";

type Dashboard = {
  totals: Record<string, number>;
  recentOrders: Array<{ id: string; customer: string; total: number; status: string; created_at: string }>;
  sales: Array<{ date: string; revenue: number; orders: number }>;
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  useEffect(() => {
    fetch("/api/admin/dashboard").then((response) => response.json()).then(setData);
  }, []);
  if (!data) return <p className="text-sm text-muted">Loading dashboard...</p>;
  const cards = [
    ["Revenue", data.totals.revenue],
    ["Orders", data.totals.orders],
    ["Products", data.totals.products],
    ["Customers", data.totals.customers],
    ["Pending", data.totals.pending],
    ["Completed", data.totals.completed],
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={String(label)} className="border border-line/10 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
            <p className="mt-3 text-2xl font-semibold text-ink">
              {label === "Revenue" ? `KES ${Number(value).toLocaleString()}` : Number(value).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
      <section className="mt-6 border border-line/10 bg-white">
        <div className="border-b border-line/10 px-5 py-4"><h2 className="font-display text-lg">Recent orders</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th></tr>
            </thead>
            <tbody>
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="border-t border-line/10">
                  <td className="px-5 py-4 font-medium">{order.id}</td>
                  <td className="px-5 py-4">{order.customer}</td>
                  <td className="px-5 py-4">KES {order.total.toLocaleString()}</td>
                  <td className="px-5 py-4"><span className="rounded-full bg-brand-light px-3 py-1 text-xs font-bold text-brand-dark">{order.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
