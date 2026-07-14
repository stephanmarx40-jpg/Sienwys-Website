import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string; attachmentId: string } }) {
  await requireAdmin();
  const attachment = await prisma.enquiryAttachment.findFirst({
    where: { id: params.attachmentId, enquiryId: params.id }
  });
  if (!attachment?.privatePath) {
    return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
  }

  const privateRoot = path.resolve(process.env.PRIVATE_UPLOAD_DIR ?? path.join(process.cwd(), "private", "uploads"));
  const resolved = path.resolve(attachment.privatePath);
  if (!resolved.startsWith(privateRoot)) {
    return NextResponse.json({ error: "Invalid attachment path." }, { status: 400 });
  }

  try {
    const bytes = await readFile(resolved);
    const safeName = attachment.filename.replace(/[^a-z0-9._-]/gi, "-");
    return new NextResponse(bytes, {
      headers: {
        "content-type": attachment.mimeType,
        "content-disposition": `attachment; filename="${safeName}"`
      }
    });
  } catch {
    return NextResponse.json({ error: "Attachment file is missing." }, { status: 404 });
  }
}
