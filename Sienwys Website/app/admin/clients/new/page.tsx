import { AdminShell } from "@/components/AdminShell";
import { ClientForm } from "@/components/SimpleAdminForms";
import { requireAdmin } from "@/lib/auth";

export default async function NewClientPage() {
  await requireAdmin();
  return <AdminShell><ClientForm /></AdminShell>;
}
