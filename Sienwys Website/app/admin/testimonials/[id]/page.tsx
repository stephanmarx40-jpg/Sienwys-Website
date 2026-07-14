import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { TestimonialForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditTestimonialPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const item = await prisma.testimonial.findUnique({ where: { id: params.id } });
  if (!item) notFound();
  return <AdminShell><TestimonialForm item={item} /></AdminShell>;
}
