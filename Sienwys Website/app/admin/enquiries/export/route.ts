import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await requireAdmin();
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } });
  const header = ["createdAt", "fullName", "companyName", "email", "phone", "requiredService", "enquiryType", "enquiryStatus"];
  const rows = enquiries.map((item) =>
    header.map((key) => JSON.stringify(String(item[key as keyof typeof item] ?? ""))).join(",")
  );
  return new NextResponse([header.join(","), ...rows].join("\n"), {
    headers: {
      "content-type": "text/csv",
      "content-disposition": "attachment; filename=enquiries.csv"
    }
  });
}
