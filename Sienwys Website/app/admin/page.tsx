import { AdminShell } from "@/components/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [totalProjects, publishedProjects, draftProjects, totalServices, totalPrints, newEnquiries, recentEnquiries] =
    await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: "PUBLISHED" } }),
      prisma.project.count({ where: { status: "DRAFT" } }),
      prisma.service.count(),
      prisma.printProduct.count(),
      prisma.enquiry.count({ where: { enquiryStatus: "NEW" } }),
      prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 })
    ]);
  const stats = [
    ["Total projects", totalProjects],
    ["Published projects", publishedProjects],
    ["Draft projects", draftProjects],
    ["Total services", totalServices],
    ["Total prints", totalPrints],
    ["New enquiries", newEnquiries]
  ];
  return (
    <AdminShell>
      <div className="grid gap-6">
        <h1 className="text-3xl font-black">Dashboard overview</h1>
        <div className="grid gap-4 md:grid-cols-3">
          {stats.map(([label, value]) => <div className="rounded-lg bg-white p-5 shadow-sm" key={label}><p className="text-sm font-bold text-black/55">{label}</p><p className="mt-2 text-4xl font-black">{value}</p></div>)}
        </div>
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Recent enquiries</h2>
          <div className="mt-4 grid gap-3">
            {recentEnquiries.map((item) => <div className="rounded border border-black/10 p-3" key={item.id}><strong>{item.fullName}</strong><span className="ml-3 text-sm text-black/55">{item.requiredService} / {item.enquiryStatus}</span></div>)}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
