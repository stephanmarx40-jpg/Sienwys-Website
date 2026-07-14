"use client";

import { useFormState } from "react-dom";
import { ActionFeedback, SubmitButton } from "@/components/FormFeedback";
import { initialActionResult, type FormAction } from "@/lib/action-result";

export function DeleteButtonForm({
  action,
  disabled = false,
  label = "Delete"
}: {
  action: FormAction;
  disabled?: boolean;
  label?: string;
}) {
  const [state, formAction] = useFormState(action, initialActionResult);
  if (disabled) {
    return <button className="rounded bg-red-700 px-3 py-2 text-sm font-bold text-white opacity-50" type="button" disabled>{label}</button>;
  }
  return (
    <form action={formAction} className="grid gap-1">
      <SubmitButton idleLabel={label} pendingLabel="Deleting..." className="rounded bg-red-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-60" />
      <ActionFeedback result={state} />
    </form>
  );
}
