"use client";

import { EnquiryStatus } from "@prisma/client";
import { useFormState } from "react-dom";
import { ActionFeedback, FieldError, SubmitButton, fieldErrorId } from "@/components/FormFeedback";
import { initialActionResult } from "@/lib/action-result";
import { updateEnquiryStatus } from "@/lib/actions";

export function EnquiryStatusForm({ id, status, internalNotes }: { id: string; status: EnquiryStatus; internalNotes?: string | null }) {
  const [state, formAction] = useFormState(updateEnquiryStatus, initialActionResult);
  return (
    <form action={formAction} className="mt-4 grid gap-3 md:grid-cols-[180px_1fr_auto]" noValidate>
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-1">
        <label className="sr-only" htmlFor={`status-${id}`}>Enquiry status</label>
        <select id={`status-${id}`} className="form-field !bg-black/5 !text-black" name="status" defaultValue={status} aria-invalid={Boolean(state.fieldErrors?.status?.length)} aria-describedby={state.fieldErrors?.status?.length ? fieldErrorId(`status-${id}`) : undefined}>{Object.values(EnquiryStatus).map((value) => <option key={value}>{value}</option>)}</select>
        <FieldError name={`status-${id}`} errors={state.fieldErrors?.status} />
      </div>
      <div className="grid gap-1">
        <label className="sr-only" htmlFor={`notes-${id}`}>Internal notes</label>
        <textarea id={`notes-${id}`} className="form-field !bg-black/5 !text-black" name="internalNotes" defaultValue={internalNotes ?? ""} placeholder="Internal notes" aria-invalid={Boolean(state.fieldErrors?.internalNotes?.length)} aria-describedby={state.fieldErrors?.internalNotes?.length ? fieldErrorId(`notes-${id}`) : undefined} />
        <FieldError name={`notes-${id}`} errors={state.fieldErrors?.internalNotes} />
      </div>
      <SubmitButton idleLabel="Update" pendingLabel="Saving..." className="rounded bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-60" />
      <div className="md:col-span-3"><ActionFeedback result={state} /></div>
    </form>
  );
}
