import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { TagForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditTagPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const item = await prisma.tag.findUnique({ where: { id: params.id } });
  if (!item) notFound();
  return <AdminShell><TagForm item={item} /></AdminShell>;
}
