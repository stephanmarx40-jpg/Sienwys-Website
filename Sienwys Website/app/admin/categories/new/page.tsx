import { AdminShell } from "@/components/AdminShell";
import { CategoryForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";

export default async function NewCategoryPage() {
  await requireAdmin();
  return <AdminShell><CategoryForm /></AdminShell>;
}
