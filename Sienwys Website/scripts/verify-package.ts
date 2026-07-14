import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const archive = process.argv[2] ?? path.join(process.cwd(), "sienwys-source.zip");
const destination = path.join(os.tmpdir(), "sienwys-verify");
const psLiteral = (value: string) => `'${value.replace(/'/g, "''")}'`;

fs.rmSync(destination, { force: true, recursive: true });

const command = [
  `Get-ChildItem -LiteralPath ${psLiteral(archive)} | Out-Null`,
  `Expand-Archive -LiteralPath ${psLiteral(archive)} -DestinationPath ${psLiteral(destination)} -Force`,
  `Get-ChildItem ${psLiteral(destination)} -Recurse -Force | Select-Object -ExpandProperty FullName`,
].join("; ");

const output = execFileSync("powershell", ["-NoProfile", "-Command", command], { encoding: "utf8" });
const forbidden = [/\.env$/, /node_modules/, /\.next/, /\.log$/, /tsconfig\.tsbuildinfo$/, /\.zip$/];
const bad = output.split(/\r?\n/).filter((line) => forbidden.some((pattern) => pattern.test(line)));
if (bad.length) {
  console.error(`Forbidden files found:\n${bad.join("\n")}`);
  process.exit(1);
}
console.log("Package verification passed");
