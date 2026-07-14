import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveLocalUpload } from "@/lib/storage";
import { checkRateLimit } from "@/lib/rate-limit";
import { AuthenticationRequiredError, ForbiddenError, UploadQuotaError, errorStatus, publicErrorMessage } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AuthenticationRequiredError("Authentication required.");
    if (user.role !== "ADMIN") throw new ForbiddenError("Administrator access required.");
    if (!(await checkRateLimit(`upload:${user.id}`, 30, 60_000))) {
      throw new UploadQuotaError("Upload limit reached. Please wait a moment.");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file supplied." }, { status: 400 });
    }
    const saved = await saveLocalUpload(file, "uploads");
    return NextResponse.json(saved);
  } catch (error) {
    return NextResponse.json({ error: publicErrorMessage(error) }, { status: errorStatus(error) });
  }
}
