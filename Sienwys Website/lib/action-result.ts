import type { ZodError } from "zod";

export type SubmittedValues = Record<string, string | string[]>;

export type ActionResult<T = undefined> = {
  success: boolean;
  message?: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
  values?: SubmittedValues;
};

export type FormAction = (previousState: ActionResult, formData: FormData) => Promise<ActionResult>;

export const initialActionResult: ActionResult = { success: false };

export function submittedValues(formData: FormData): SubmittedValues {
  const values: SubmittedValues = {};
  for (const [key, entry] of formData.entries()) {
    if (key === "password" || key.startsWith("$ACTION_") || typeof entry !== "string") continue;
    const current = values[key];
    if (current === undefined) values[key] = entry;
    else values[key] = Array.isArray(current) ? [...current, entry] : [current, entry];
  }
  return values;
}

export function validationResult(error: ZodError, values?: SubmittedValues): ActionResult {
  const fieldErrors = Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]))
  );
  return {
    success: false,
    formError: "Please correct the highlighted fields.",
    fieldErrors,
    values
  };
}

export function fieldFailureResult(
  field: string,
  message: string,
  values?: SubmittedValues
): ActionResult {
  return {
    success: false,
    formError: "Please correct the highlighted fields.",
    fieldErrors: { [field]: [message] },
    values
  };
}

export function failureResult(
  message = "Something went wrong. Please try again.",
  values?: SubmittedValues
): ActionResult {
  return { success: false, formError: message, values };
}

export function successResult<T>(message: string, data?: T): ActionResult<T> {
  return { success: true, message, data };
}
