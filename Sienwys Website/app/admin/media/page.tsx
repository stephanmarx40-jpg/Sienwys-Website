import Image from "next/image";
import { AdminShell } from "@/components/AdminShell";
import { DeleteButtonForm } from "@/components/DeleteButtonForm";
import { MediaMetadataForm } from "@/components/MediaMetadataForm";
import { UploadField } from "@/components/UploadField";
import { deleteMediaAsset } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function MediaPage() {
  await requireAdmin();
  const media = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, include: { usages: true }, take: 60 });
  return (
    <AdminShell>
      <section className="grid gap-6">
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-black">Media Library</h1>
          <p className="mt-2 text-sm text-black/55">Upload images once, then copy their URLs into content fields.</p>
          <div className="mt-5"><UploadField label="Upload media" name="unused" multiple /></div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">{!media.length ? <p className="rounded border border-dashed bg-white p-6 text-black/55">No media assets recorded yet.</p> : null}{media.map((asset) => <div className="rounded bg-white p-3 shadow-sm" key={asset.id}>{asset.mimeType.startsWith("image/") ? <div className="relative h-40 overflow-hidden rounded"><Image src={asset.url} alt={asset.alt ?? asset.filename} fill className="object-cover" /></div> : null}<p className="mt-3 break-all text-xs font-bold">{asset.url}</p><p className="text-xs text-black/55">{asset.filename} / {asset.mimeType} / {Math.round(asset.size / 1024)}KB</p><p className="text-xs font-bold">Usage count: {asset.usages.length}</p><MediaMetadataForm asset={asset} /><div className="mt-2"><DeleteButtonForm action={deleteMediaAsset.bind(null, asset.id)} disabled={asset.usages.length > 0} /></div></div>)}</div>
      </section>
    </AdminShell>
  );
}
