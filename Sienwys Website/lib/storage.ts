import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { FileTooLargeError, InvalidFileSignatureError, UnsupportedMediaError } from "@/lib/errors";

const allowed = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export async function saveLocalUpload(file: File, folder = "uploads") {
  const maxMb = Number(process.env.MAX_UPLOAD_MB ?? 8);
  if (!allowed.has(file.type)) {
    throw new UnsupportedMediaError("Only JPG, PNG, WebP and PDF files are allowed.");
  }
  if (file.size > maxMb * 1024 * 1024) {
    throw new FileTooLargeError(`File must be smaller than ${maxMb}MB.`);
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLikeAllowedFile(bytes, file.type)) {
    throw new InvalidFileSignatureError("File content does not match the selected file type.");
  }

  const extension = extensionFor(file.name, file.type);
  const filename = `${randomUUID()}${extension}`;
  const relative = `/${folder}/${filename}`;
  const destination = path.join(process.cwd(), "public", folder, filename);

  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);

  const saved = {
    filename: file.name,
    url: relative,
    mimeType: file.type,
    size: file.size
  };

  try {
    await prisma.mediaAsset.create({ data: saved });
  } catch {
    // Uploads still work in local mock mode or before migrations have run.
  }

  return saved;
}

export async function savePrivateAttachment(file: File) {
  const maxMb = Number(process.env.MAX_ATTACHMENT_MB ?? process.env.MAX_UPLOAD_MB ?? 8);
  if (!allowed.has(file.type)) {
    throw new UnsupportedMediaError("Only JPG, PNG, WebP and PDF attachments are allowed.");
  }
  if (file.size > maxMb * 1024 * 1024) {
    throw new FileTooLargeError(`Attachment must be smaller than ${maxMb}MB.`);
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLikeAllowedFile(bytes, file.type)) {
    throw new InvalidFileSignatureError("Attachment content does not match the selected file type.");
  }

  const extension = extensionFor(file.name, file.type);
  const storedName = `${randomUUID()}${extension}`;
  const uploadRoot = process.env.PRIVATE_UPLOAD_DIR ?? path.join(process.cwd(), "private", "uploads");
  const destination = path.join(uploadRoot, storedName);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);

  return {
    filename: file.name,
    storedName,
    privatePath: destination,
    url: null,
    mimeType: file.type,
    size: file.size
  };
}

function extensionFor(filename: string, mimeType: string) {
  const ext = path.extname(filename).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp", ".pdf"].includes(ext)) return ext === ".jpeg" ? ".jpg" : ext;
  if (mimeType === "image/png") return ".png";
  if (mimeType === "image/webp") return ".webp";
  if (mimeType === "application/pdf") return ".pdf";
  return ".jpg";
}

export function looksLikeAllowedFile(bytes: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8;
  if (mimeType === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mimeType === "image/webp") return bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
  if (mimeType === "application/pdf") return bytes.subarray(0, 4).toString() === "%PDF";
  return false;
}
