import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/AdminForms";
import { saveProject } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditProjectPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const [item, categories, tags, services] = await Promise.all([
    prisma.project.findUnique({ where: { id: params.id }, include: { images: { orderBy: { order: "asc" } }, videos: { orderBy: { order: "asc" } }, categories: true, tags: true, services: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
    prisma.service.findMany({ orderBy: { title: "asc" } })
  ]);
  if (!item) notFound();
  return <AdminShell><ProjectForm action={saveProject} item={item} categories={categories} tags={tags} services={services} /></AdminShell>;
}
