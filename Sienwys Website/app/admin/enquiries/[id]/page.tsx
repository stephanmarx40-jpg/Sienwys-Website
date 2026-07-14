import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { EnquiryStatusForm } from "@/components/EnquiryStatusForm";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EnquiryDetailPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const item = await prisma.enquiry.findUnique({
    where: { id: params.id },
    include: { attachments: true, history: { orderBy: { createdAt: "desc" } } }
  });
  if (!item) notFound();

  return (
    <AdminShell>
      <article className="grid gap-6">
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black">{item.fullName}</h1>
              <p className="mt-2 text-black/60">{item.companyName} / {item.enquiryType} / {item.enquiryStatus}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              <a className="rounded bg-black px-3 py-2 font-bold text-white" href={`mailto:${item.email}`}>Copy email</a>
              {item.phone ? <a className="rounded bg-black px-3 py-2 font-bold text-white" href={`tel:${item.phone}`}>Call phone</a> : null}
            </div>
          </div>
          <dl className="mt-6 grid gap-4 md:grid-cols-2">
            <div><dt className="font-black">Email</dt><dd>{item.email}</dd></div>
            <div><dt className="font-black">Phone</dt><dd>{item.phone ?? "Not supplied"}</dd></div>
            <div><dt className="font-black">Source</dt><dd>{item.source}</dd></div>
            <div><dt className="font-black">Preferred date</dt><dd>{item.preferredDate?.toLocaleDateString() ?? "Not supplied"}</dd></div>
            <div><dt className="font-black">Budget</dt><dd>{item.estimatedBudget ?? "Not supplied"}</dd></div>
            <div><dt className="font-black">Deliverables</dt><dd>{item.deliverables ?? "Not supplied"}</dd></div>
          </dl>
          <div className="mt-6"><h2 className="font-black">Message</h2><p className="mt-2 whitespace-pre-wrap text-black/70">{item.description}</p></div>
          <div className="mt-6"><h2 className="font-black">Attachments</h2>{item.attachments.length ? item.attachments.map((file) => <a className="mt-2 block text-blue-700 underline" href={`/admin/enquiries/${item.id}/attachments/${file.id}/download`} key={file.id}>Download {file.filename}</a>) : <p className="text-black/55">No attachments.</p>}</div>
        </section>
        <section className="rounded-lg bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Status and notes</h2>
          <EnquiryStatusForm id={item.id} status={item.enquiryStatus} internalNotes={item.internalNotes} />
          <div className="mt-6 grid gap-2">
            {item.history.map((history) => <div className="rounded border border-black/10 p-3 text-sm" key={history.id}><strong>{history.previousStatus ?? "START"} {"->"} {history.newStatus}</strong><span className="ml-2 text-black/55">{history.createdAt.toLocaleString()}</span>{history.changedByEmailSnapshot ? <p>By {history.changedByEmailSnapshot}</p> : null}{history.note ? <p>{history.note}</p> : null}</div>)}
          </div>
        </section>
      </article>
    </AdminShell>
  );
}
