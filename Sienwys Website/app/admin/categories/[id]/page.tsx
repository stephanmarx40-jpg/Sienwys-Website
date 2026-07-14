import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { CategoryForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditCategoryPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const item = await prisma.category.findUnique({ where: { id: params.id } });
  if (!item) notFound();
  return <AdminShell><CategoryForm item={item} /></AdminShell>;
}
