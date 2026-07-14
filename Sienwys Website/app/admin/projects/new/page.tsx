import { AdminShell } from "@/components/AdminShell";
import { ProjectForm } from "@/components/AdminForms";
import { saveProject } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NewProjectPage() {
  await requireAdmin();
  const [categories, tags, services] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
    prisma.service.findMany({ orderBy: { title: "asc" } })
  ]);
  return <AdminShell><ProjectForm action={saveProject} categories={categories} tags={tags} services={services} /></AdminShell>;
}
