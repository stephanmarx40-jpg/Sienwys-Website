import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { ServiceForm } from "@/components/AdminForms";
import { saveService } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditServicePage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const [item, projects] = await Promise.all([
    prisma.service.findUnique({ where: { id: params.id }, include: { images: { orderBy: { order: "asc" } }, relatedProjects: true } }),
    prisma.project.findMany({ orderBy: { title: "asc" } })
  ]);
  if (!item) notFound();
  return <AdminShell><ServiceForm action={saveService} item={item} projects={projects} /></AdminShell>;
}
