import { AdminShell } from "@/components/AdminShell";
import { TestimonialForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";

export default async function NewTestimonialPage() {
  await requireAdmin();
  return <AdminShell><TestimonialForm /></AdminShell>;
}
