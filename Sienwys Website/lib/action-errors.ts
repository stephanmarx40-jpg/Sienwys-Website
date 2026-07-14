import { Prisma } from "@prisma/client";
import {
  failureResult,
  fieldFailureResult,
  type ActionResult,
  type SubmittedValues
} from "@/lib/action-result";
import { errorStatus } from "@/lib/errors";

type ErrorOptions = {
  context: string;
  uniqueField?: string;
  values?: SubmittedValues;
};

const unavailableCodes = new Set(["P1000", "P1001", "P1002", "P1003", "P1008", "P1011", "P1017"]);

function prismaCode(error: unknown) {
  if (typeof error !== "object" || error === null || !("code" in error)) return undefined;
  return typeof error.code === "string" ? error.code : undefined;
}

function looksLikeUnavailableDatabase(error: unknown) {
  const code = prismaCode(error);
  if (code && unavailableCodes.has(code)) return true;
  if (error instanceof Prisma.PrismaClientInitializationError) return true;
  const message = error instanceof Error ? error.message : "";
  return /can(?:not|'t) reach database|connection (?:refused|closed)|database server.*unavailable/i.test(message);
}

export function actionErrorResult(error: unknown, options: ErrorOptions): ActionResult {
  const code = prismaCode(error);

  if (code === "P2002") {
    return options.uniqueField
      ? fieldFailureResult(
          options.uniqueField,
          options.uniqueField === "slug" ? "This slug is already in use." : "This value is already in use.",
          options.values
        )
      : failureResult("A record with this value already exists.", options.values);
  }
  if (code === "P2003" || code === "P2014") {
    return failureResult("A selected related item no longer exists.", options.values);
  }
  if (code === "P2025") {
    return failureResult("This item could not be found.", options.values);
  }
  if (looksLikeUnavailableDatabase(error)) {
    return failureResult("The database is currently unavailable. Please try again.", options.values);
  }
  if (error instanceof Error && errorStatus(error) !== 500) {
    return failureResult(error.message, options.values);
  }

  console.error(`[${options.context}] Unexpected action error`, error);
  return failureResult("Something went wrong. Please try again.", options.values);
}
