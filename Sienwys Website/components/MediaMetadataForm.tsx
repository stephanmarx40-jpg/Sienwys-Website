"use client";

import { useFormState } from "react-dom";
import { ActionFeedback, FieldError, SubmitButton, fieldErrorId, resultValue } from "@/components/FormFeedback";
import { initialActionResult } from "@/lib/action-result";
import { saveMediaMetadata } from "@/lib/actions";

export function MediaMetadataForm({ asset }: { asset: { id: string; title: string | null; alt: string | null; caption: string | null } }) {
  const [state, formAction] = useFormState(saveMediaMetadata, initialActionResult);
  const titleErrorName = `title-${asset.id}`;
  const altErrorName = `alt-${asset.id}`;
  const captionErrorName = `caption-${asset.id}`;
  return (
    <form action={formAction} className="mt-3 grid gap-2" noValidate>
      <input type="hidden" name="id" value={asset.id} />
      <ActionFeedback result={state} />
      <label className="grid gap-1 text-xs font-bold">Title<input className="form-field !bg-black/5 !text-black" name="title" defaultValue={resultValue(state, "title", asset.title ?? "")} aria-invalid={Boolean(state.fieldErrors?.title?.length)} aria-describedby={state.fieldErrors?.title?.length ? fieldErrorId(titleErrorName) : undefined} /><FieldError name={titleErrorName} errors={state.fieldErrors?.title} /></label>
      <label className="grid gap-1 text-xs font-bold">Alt text<input className="form-field !bg-black/5 !text-black" name="alt" defaultValue={resultValue(state, "alt", asset.alt ?? "")} aria-invalid={Boolean(state.fieldErrors?.alt?.length)} aria-describedby={state.fieldErrors?.alt?.length ? fieldErrorId(altErrorName) : undefined} /><FieldError name={altErrorName} errors={state.fieldErrors?.alt} /></label>
      <label className="grid gap-1 text-xs font-bold">Caption<textarea className="form-field !bg-black/5 !text-black" name="caption" defaultValue={resultValue(state, "caption", asset.caption ?? "")} aria-invalid={Boolean(state.fieldErrors?.caption?.length)} aria-describedby={state.fieldErrors?.caption?.length ? fieldErrorId(captionErrorName) : undefined} /><FieldError name={captionErrorName} errors={state.fieldErrors?.caption} /></label>
      <SubmitButton idleLabel="Save metadata" pendingLabel="Saving metadata..." className="rounded bg-black px-3 py-2 text-sm font-bold text-white disabled:opacity-60" />
    </form>
  );
}
