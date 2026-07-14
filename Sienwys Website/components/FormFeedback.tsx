"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { ActionResult } from "@/lib/action-result";

export function resultValue(result: ActionResult, name: string, fallback = "") {
  const value = result.values?.[name];
  if (Array.isArray(value)) return value[0] ?? fallback;
  return value ?? fallback;
}

export function resultValues(result: ActionResult, name: string) {
  const value = result.values?.[name];
  if (Array.isArray(value)) return value;
  return value === undefined ? [] : [value];
}

export function resultChecked(result: ActionResult, name: string, fallback = false) {
  if (!result.values) return fallback;
  return resultValues(result, name).includes("on");
}

export function fieldErrorId(name: string) {
  return `${name}-error`;
}

export function FieldError({ errors, name }: { errors?: string[]; name: string }) {
  if (!errors?.length) return null;
  return (
    <span id={fieldErrorId(name)} className="rounded bg-red-50 px-2 py-1 text-sm font-semibold text-red-800">
      {errors.join(" ")}
    </span>
  );
}

export function ActionFeedback({ result }: { result: ActionResult }) {
  const feedbackRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!result.values) return;
    const form = feedbackRef.current?.closest("form");
    if (!form) return;

    for (const input of Array.from(form.querySelectorAll<HTMLInputElement>('input[type="checkbox"], input[type="radio"]'))) {
      input.checked = false;
    }

    for (const [name, rawValue] of Object.entries(result.values)) {
      const values = Array.isArray(rawValue) ? rawValue : [rawValue];
      const controls = Array.from(form.elements).filter(
        (element) => element instanceof HTMLElement && element.getAttribute("name") === name
      );
      for (const control of controls) {
        if (control instanceof HTMLInputElement && (control.type === "checkbox" || control.type === "radio")) {
          control.checked = values.includes(control.value);
        } else if (control instanceof HTMLInputElement && control.type !== "file") {
          control.value = values[0] ?? "";
        } else if (control instanceof HTMLTextAreaElement) {
          control.value = values[0] ?? "";
        } else if (control instanceof HTMLSelectElement) {
          for (const option of Array.from(control.options)) option.selected = values.includes(option.value);
        }
      }
    }
  }, [result]);

  if (result.success && result.message) {
    return (
      <p ref={feedbackRef} className="rounded border border-green-300 bg-green-50 p-3 text-sm font-bold text-green-800" role="status" aria-live="polite">
        {result.message}
      </p>
    );
  }
  if (result.formError) {
    return (
      <p ref={feedbackRef} className="rounded border border-red-300 bg-red-50 p-3 text-sm font-bold text-red-800" role="alert" aria-live="assertive">
        {result.formError}
      </p>
    );
  }
  return null;
}

export function SubmitButton({
  idleLabel,
  pendingLabel = "Saving...",
  className = "button-primary max-w-max"
}: {
  idleLabel: string;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}
