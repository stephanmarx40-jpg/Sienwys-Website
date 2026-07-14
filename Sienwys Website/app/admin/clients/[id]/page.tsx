import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { ClientForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditClientPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const item = await prisma.client.findUnique({ where: { id: params.id } });
  if (!item) notFound();
  return <AdminShell><ClientForm item={item} /></AdminShell>;
}
