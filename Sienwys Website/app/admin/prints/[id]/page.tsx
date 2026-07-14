import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { PrintForm } from "@/components/AdminForms";
import { savePrint } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditPrintPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const item = await prisma.printProduct.findUnique({ where: { id: params.id }, include: { images: { orderBy: { order: "asc" } }, sizes: true } });
  if (!item) notFound();
  return <AdminShell><PrintForm action={savePrint} item={item} /></AdminShell>;
}
