import Link from "next/link";
import { EnquiryStatus, EnquiryType } from "@prisma/client";
import { AdminShell } from "@/components/AdminShell";
import { EnquiryStatusForm } from "@/components/EnquiryStatusForm";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminEnquiriesPage({ searchParams }: { searchParams: { status?: string; type?: string; q?: string } }) {
  await requireAdmin();
  const selectedStatus = Object.values(EnquiryStatus).includes(searchParams.status as EnquiryStatus)
    ? (searchParams.status as EnquiryStatus)
    : undefined;
  const selectedType = Object.values(EnquiryType).includes(searchParams.type as EnquiryType)
    ? (searchParams.type as EnquiryType)
    : undefined;
  const enquiries = await prisma.enquiry.findMany({
    where: {
      ...(selectedStatus ? { enquiryStatus: selectedStatus } : {}),
      ...(selectedType ? { enquiryType: selectedType } : {}),
      ...(searchParams.q ? { OR: [{ fullName: { contains: searchParams.q, mode: "insensitive" } }, { email: { contains: searchParams.q, mode: "insensitive" } }] } : {})
    },
    include: { attachments: true },
    orderBy: { createdAt: "desc" }
  });
  return (
    <AdminShell>
      <div className="grid gap-6">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-black">Enquiries</h1>
            <Link className="rounded bg-black px-4 py-2 text-sm font-bold text-white" href="/admin/enquiries/export">Export CSV</Link>
          </div>
          <form className="mt-4 flex flex-wrap gap-3">
            <input className="form-field max-w-xs !bg-black/5 !text-black" name="q" placeholder="Search" />
            <select className="form-field max-w-xs !bg-black/5 !text-black" name="status" defaultValue={searchParams.status ?? ""}><option value="">Any status</option><option>NEW</option><option>CONTACTED</option><option>QUOTED</option><option>COMPLETED</option><option>ARCHIVED</option></select>
            <select className="form-field max-w-xs !bg-black/5 !text-black" name="type" defaultValue={searchParams.type ?? ""}><option value="">Any type</option><option>GENERAL</option><option>QUOTE</option><option>SERVICE</option><option>PROJECT</option><option>PRINT</option></select>
            <button className="rounded bg-black px-4 py-2 text-sm font-bold text-white">Filter</button>
          </form>
        </div>
        {enquiries.map((item) => (
          <article className="rounded-lg bg-white p-5 shadow-sm" key={item.id}>
            <div className="flex flex-wrap justify-between gap-3">
              <div><h2 className="text-xl font-black"><Link href={`/admin/enquiries/${item.id}`}>{item.fullName}</Link></h2><p className="text-sm text-black/60">{item.email} / {item.requiredService} / {item.enquiryType}</p></div>
              <strong>{item.enquiryStatus}</strong>
            </div>
            <p className="mt-4 text-black/70">{item.description}</p>
            <EnquiryStatusForm id={item.id} status={item.enquiryStatus} internalNotes={item.internalNotes} />
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
