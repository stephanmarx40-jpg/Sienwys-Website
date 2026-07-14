import { execFileSync } from "node:child_process";

if (process.env.NODE_ENV === "production") {
  console.error("demo:reset is disabled in production.");
  process.exit(1);
}

console.log("Resetting demonstration content with prisma seed...");
execFileSync("tsx", ["prisma/seed.ts"], { stdio: "inherit" });
console.log("Demonstration content reset complete.");
