import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { DeleteButtonForm } from "@/components/DeleteButtonForm";
import { deleteEntity } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminProjectsPage({ searchParams }: { searchParams: { q?: string; saved?: string; page?: string } }) {
  await requireAdmin();
  const q = searchParams.q ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 10;
  const projects = await prisma.project.findMany({
    where: q ? { title: { contains: q, mode: "insensitive" } } : {},
    orderBy: { updatedAt: "desc" },
    skip: (page - 1) * take,
    take
  });
  return (
    <AdminShell>
      <div className="grid gap-6">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h1 className="text-2xl font-black">Projects</h1>{searchParams.saved ? <p className="text-sm font-bold text-green-700" role="status" aria-live="polite">Project saved.</p> : null}</div>
            <Link className="rounded bg-black px-4 py-2 text-sm font-bold text-white" href="/admin/projects/new">Create project</Link>
          </div>
          <form className="mt-4 flex gap-2"><input className="form-field max-w-sm !bg-black/5 !text-black" name="q" placeholder="Search projects" defaultValue={q} /><button className="rounded bg-black px-4 text-sm font-bold text-white">Search</button></form>
          <div className="mt-4 grid gap-3">
            {!projects.length ? <p className="rounded border border-dashed border-black/20 p-6 text-black/55">No projects found.</p> : null}
            {projects.map((project) => (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-black/10 p-3" key={project.id}>
                <div><strong>{project.title}</strong><p className="text-sm text-black/55">{project.status === "PUBLISHED" ? "Published" : "Draft"} / {project.slug}</p></div>
                <div className="flex gap-2"><Link className="rounded bg-black px-3 py-2 text-sm font-bold text-white" href={`/admin/projects/${project.id}`}>Edit</Link><DeleteButtonForm action={deleteEntity.bind(null, "project", project.id)} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
