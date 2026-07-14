import { AdminShell } from "@/components/AdminShell";
import { TagForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";

export default async function NewTagPage() {
  await requireAdmin();
  return <AdminShell><TagForm /></AdminShell>;
}
