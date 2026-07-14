import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { DeleteButtonForm } from "@/components/DeleteButtonForm";
import { deleteSimpleEntity } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function CategoriesPage({ searchParams }: { searchParams: { saved?: string } }) {
  await requireAdmin();
  const items = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return <AdminShell><section className="rounded-lg bg-white p-5 shadow-sm"><div className="flex justify-between"><div><h1 className="text-2xl font-black">Categories</h1>{searchParams.saved ? <p className="text-sm font-bold text-green-700" role="status" aria-live="polite">Category saved.</p> : null}</div><Link className="rounded bg-black px-4 py-2 text-sm font-bold text-white" href="/admin/categories/new">Create category</Link></div><div className="mt-4 grid gap-3">{!items.length ? <p className="rounded border border-dashed p-6 text-black/55">No categories yet.</p> : null}{items.map((item) => <div className="flex items-center justify-between border-b py-3" key={item.id}><p><strong>{item.name}</strong> / {item.slug}</p><div className="flex gap-2"><Link className="rounded bg-black px-3 py-2 text-sm font-bold text-white" href={`/admin/categories/${item.id}`}>Edit</Link><DeleteButtonForm action={deleteSimpleEntity.bind(null, "category", item.id)} /></div></div>)}</div></section></AdminShell>;
}
