import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/adminAuth";

const nav = [
  ["Dashboard", "/admin"],
  ["Products", "/admin/products"],
  ["Orders", "/admin/orders"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin-login");
  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 bg-brand-dark text-white lg:flex lg:flex-col">
        <Link href="/admin" className="border-b border-white/10 px-6 py-5 font-display text-lg">
          LION OF JUDAH
        </Link>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className="block rounded px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10 hover:text-white">
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/10 p-5">
          <p className="text-sm font-semibold">{admin.name}</p>
          <p className="mt-1 text-xs text-white/50">{admin.role}</p>
        </div>
      </aside>
      <main className="lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line/10 bg-white px-5 lg:px-8">
          <h1 className="font-display text-xl text-ink">Administration</h1>
          <form action="/api/admin/auth/logout" method="post">
            <button className="text-xs font-bold uppercase tracking-wider text-muted hover:text-red-600" type="submit">Logout</button>
          </form>
        </header>
        <div className="p-5 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
