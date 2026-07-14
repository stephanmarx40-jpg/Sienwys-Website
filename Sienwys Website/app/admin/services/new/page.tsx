import { AdminShell } from "@/components/AdminShell";
import { ServiceForm } from "@/components/AdminForms";
import { saveService } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NewServicePage() {
  await requireAdmin();
  const projects = await prisma.project.findMany({ orderBy: { title: "asc" } });
  return <AdminShell><ServiceForm action={saveService} projects={projects} /></AdminShell>;
}
