import Link from "next/link";
import { logoutAction } from "@/lib/actions";

const nav = [
  ["Overview", "/admin"],
  ["Projects", "/admin/projects"],
  ["Services", "/admin/services"],
  ["Prints", "/admin/prints"],
  ["Testimonials", "/admin/testimonials"],
  ["Clients", "/admin/clients"],
  ["Categories", "/admin/categories"],
  ["Tags", "/admin/tags"],
  ["Media", "/admin/media"],
  ["Enquiries", "/admin/enquiries"]
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f4f1ea] text-[#151515]">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <Link href="/admin" className="font-black">
              Sienwys Admin
            </Link>
            {process.env.NODE_ENV !== "production" ? (
              <p className="mt-1 text-xs font-bold uppercase text-[#9a4b25]">Demo mode: placeholder content may remain.</p>
            ) : null}
          </div>
          <form action={logoutAction}>
            <button className="rounded-sm bg-black px-4 py-2 text-sm font-bold text-white">Log out</button>
          </form>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[220px_1fr]">
        <aside className="grid content-start gap-2">
          {nav.map(([label, href]) => (
            <Link className="rounded-sm bg-white px-4 py-3 text-sm font-bold shadow-sm" href={href} key={href}>
              {label}
            </Link>
          ))}
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
