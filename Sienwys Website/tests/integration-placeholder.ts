import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { actionErrorResult } from "../lib/action-errors";

const databaseUrl = process.env.TEST_DATABASE_URL;

if (!databaseUrl) {
  console.log("Integration tests skipped: TEST_DATABASE_URL is not configured.");
  process.exit(0);
}

const databaseName = new URL(databaseUrl).pathname.replace(/^\//, "");
if (!/test/i.test(databaseName) && process.env.ALLOW_TEST_DATABASE_RESET !== "true") {
  throw new Error(
    "Refusing to reset a database whose name does not contain 'test'. Set ALLOW_TEST_DATABASE_RESET=true only for an isolated disposable database."
  );
}

const commandEnvironment = {
  ...process.env,
  DATABASE_URL: databaseUrl,
  PATH: `${path.resolve("node_modules", ".bin")}${path.delimiter}${process.env.PATH ?? ""}`
};

function runPrisma(args: string[]) {
  const result = spawnSync(
    process.execPath,
    [path.resolve("node_modules", "prisma", "build", "index.js"), ...args],
    { cwd: process.cwd(), env: commandEnvironment, stdio: "inherit" }
  );
  assert.equal(result.status, 0, `prisma ${args.join(" ")} failed`);
}

async function main() {
  const resetClient = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  await resetClient.$executeRawUnsafe('DROP SCHEMA IF EXISTS "public" CASCADE');
  await resetClient.$executeRawUnsafe('CREATE SCHEMA "public"');
  await resetClient.$disconnect();

  runPrisma(["migrate", "deploy"]);
  runPrisma(["db", "seed"]);
  runPrisma(["migrate", "status"]);

  const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  try {
    assert.ok((await prisma.user.count()) >= 1, "Seed should create an admin user.");
    assert.ok((await prisma.project.count()) >= 1, "Seed should create projects.");
    assert.ok((await prisma.service.count()) >= 1, "Seed should create services.");

    const existing = await prisma.project.findFirstOrThrow();
    let duplicateError: unknown;
    try {
      await prisma.project.create({
        data: {
          title: "Duplicate slug regression",
          slug: existing.slug,
          clientName: "Regression Client",
          industry: "Industrial",
          location: "Gauteng",
          projectDate: new Date("2026-01-01"),
          summary: "A sufficiently detailed project summary for the duplicate slug regression test.",
          description: "A sufficiently detailed project description for the duplicate slug regression test workflow.",
          coverImage: "/images/industrial-hero.png",
          challenges: "A valid challenge statement.",
          approach: "A valid approach statement.",
          results: "A valid result statement."
        }
      });
    } catch (error) {
      duplicateError = error;
    }
    assert.ok(duplicateError, "Creating a duplicate project slug should fail.");
    const duplicateResult = actionErrorResult(duplicateError, {
      context: "integration.duplicateProjectSlug",
      uniqueField: "slug"
    });
    assert.deepEqual(duplicateResult.fieldErrors?.slug, ["This slug is already in use."]);
  } finally {
    await prisma.$disconnect();
  }

  console.log("Clean migration, seed, status, and duplicate slug integration tests passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
