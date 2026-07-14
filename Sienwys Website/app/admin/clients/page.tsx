import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { DeleteButtonForm } from "@/components/DeleteButtonForm";
import { deleteSimpleEntity } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminClientsPage({ searchParams }: { searchParams: { saved?: string } }) {
  await requireAdmin();
  const clients = await prisma.client.findMany({ orderBy: { order: "asc" } });
  return (
    <AdminShell>
      <div className="rounded-lg bg-white p-5 shadow-sm">
        <div className="flex justify-between gap-3"><div><h1 className="text-2xl font-black">Clients</h1>{searchParams.saved ? <p className="text-sm font-bold text-green-700" role="status" aria-live="polite">Client saved.</p> : null}</div><Link className="rounded bg-black px-4 py-2 text-sm font-bold text-white" href="/admin/clients/new">Add client</Link></div>
        <div className="mt-4 grid gap-3">{!clients.length ? <p className="rounded border border-dashed p-6 text-black/55">No clients yet.</p> : null}{clients.map((item) => <div className="flex flex-wrap items-center justify-between gap-3 border-b py-3" key={item.id}><p><strong>{item.name}</strong> / {item.visible ? "Visible" : "Hidden"}</p><div className="flex gap-2"><Link className="rounded bg-black px-3 py-2 text-sm font-bold text-white" href={`/admin/clients/${item.id}`}>Edit</Link><DeleteButtonForm action={deleteSimpleEntity.bind(null, "client", item.id)} /></div></div>)}</div>
      </div>
    </AdminShell>
  );
}
