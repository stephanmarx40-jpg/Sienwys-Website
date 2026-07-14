import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../lib/prisma";

export type CleanupCandidate = {
  kind: "database-unused" | "database-missing-file" | "filesystem-orphan";
  id?: string;
  url?: string;
  filePath: string;
  ageDays?: number;
};

export function isOldEnough(date: Date, graceDays: number, now = new Date()) {
  return now.getTime() - date.getTime() >= graceDays * 24 * 60 * 60 * 1000;
}

const confirmDelete = process.argv.includes("--confirm") || process.argv.includes("--delete");
const graceDays = Number(process.env.MEDIA_CLEANUP_GRACE_DAYS ?? 7);
const maxBatch = Number(process.env.MEDIA_CLEANUP_MAX_BATCH ?? 100);
const publicUploadDir = path.resolve(process.env.PUBLIC_UPLOAD_DIR ?? path.join(process.cwd(), "public", "uploads"));

async function listFiles(dir: string) {
  try {
    return (await readdir(dir)).map((name) => path.join(dir, name));
  } catch {
    return [];
  }
}

async function main() {
  const assets = await prisma.mediaAsset.findMany({
    where: { usages: { none: {} } },
    include: { usages: true },
    take: maxBatch
  });
  const candidates: CleanupCandidate[] = [];

  for (const asset of assets) {
    if (!isOldEnough(asset.createdAt, graceDays)) {
      console.log(`SKIP recent upload: ${asset.url}`);
      continue;
    }
    const filePath = asset.url.startsWith("/uploads/")
      ? path.join(process.cwd(), "public", asset.url)
      : "";
    if (!filePath) {
      candidates.push({ kind: "database-missing-file", id: asset.id, url: asset.url, filePath: asset.url });
      continue;
    }
    try {
      await stat(filePath);
      candidates.push({ kind: "database-unused", id: asset.id, url: asset.url, filePath });
    } catch {
      candidates.push({ kind: "database-missing-file", id: asset.id, url: asset.url, filePath });
    }
  }

  const files = await listFiles(publicUploadDir);
  const assetUrls = new Set((await prisma.mediaAsset.findMany({ select: { url: true } })).map((asset) => asset.url));
  for (const filePath of files) {
    const url = `/uploads/${path.basename(filePath)}`;
    if (!assetUrls.has(url)) candidates.push({ kind: "filesystem-orphan", url, filePath });
  }

  for (const candidate of candidates.slice(0, maxBatch)) {
    console.log(`${confirmDelete ? "DELETE" : "DRY RUN"} ${candidate.kind}: ${candidate.url ?? candidate.filePath}`);
    if (!confirmDelete) continue;
    try {
      if (candidate.id) await prisma.mediaAsset.delete({ where: { id: candidate.id } });
      await unlink(candidate.filePath).catch(() => undefined);
    } catch (error) {
      console.log(`SKIP failed deletion: ${candidate.url ?? candidate.filePath} (${error instanceof Error ? error.message : "unknown error"})`);
    }
  }
}

if (require.main === module) {
  main()
    .catch((error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    })
    .finally(async () => prisma.$disconnect?.());
}
