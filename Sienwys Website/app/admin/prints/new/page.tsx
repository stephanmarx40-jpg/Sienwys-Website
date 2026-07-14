import { AdminShell } from "@/components/AdminShell";
import { PrintForm } from "@/components/AdminForms";
import { savePrint } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";

export default async function NewPrintPage() {
  await requireAdmin();
  return <AdminShell><PrintForm action={savePrint} /></AdminShell>;
}
