"use client";

import { useFormState } from "react-dom";
import { ActionFeedback, FieldError, SubmitButton, fieldErrorId } from "@/components/FormFeedback";
import { UploadField } from "@/components/UploadField";
import { initialActionResult } from "@/lib/action-result";
import { saveCategory, saveClient, saveTag, saveTestimonial } from "@/lib/actions";

function InputField({
  label,
  name,
  value,
  type = "text",
  required = false,
  errors
}: {
  label: string;
  name: string;
  value?: string | number;
  type?: string;
  required?: boolean;
  errors?: string[];
}) {
  return (
    <label className="grid gap-2 text-sm font-bold">
      {label}
      <input
        className="form-field !bg-black/5 !text-black"
        name={name}
        type={type}
        defaultValue={value ?? ""}
        required={required}
        aria-invalid={Boolean(errors?.length)}
        aria-describedby={errors?.length ? fieldErrorId(name) : undefined}
      />
      <FieldError name={name} errors={errors} />
    </label>
  );
}

export function TestimonialForm({ item }: { item?: any }) {
  const [state, formAction] = useFormState(saveTestimonial, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-4 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <InputField label="Client name" name="clientName" value={item?.clientName} required errors={errors?.clientName} />
      <InputField label="Company" name="clientCompany" value={item?.clientCompany} required errors={errors?.clientCompany} />
      <InputField label="Position" name="clientPosition" value={item?.clientPosition} errors={errors?.clientPosition} />
      <label className="grid gap-2 text-sm font-bold">
        Quote
        <textarea className="form-field !bg-black/5 !text-black" name="quote" rows={5} defaultValue={item?.quote ?? ""} required aria-invalid={Boolean(errors?.quote?.length)} aria-describedby={errors?.quote?.length ? fieldErrorId("quote") : undefined} />
        <FieldError name="quote" errors={errors?.quote} />
      </label>
      <UploadField label="Optional image" name="image" defaultValue={item?.image ?? ""} errors={errors?.image} />
      <InputField label="Display order" name="order" type="number" value={item?.order ?? 0} errors={errors?.order} />
      <label className="flex gap-2 text-sm font-bold"><input type="checkbox" name="visible" defaultChecked={item?.visible ?? true} /> Visible</label>
      <SubmitButton idleLabel="Save testimonial" pendingLabel="Saving testimonial..." />
    </form>
  );
}

export function ClientForm({ item }: { item?: any }) {
  const [state, formAction] = useFormState(saveClient, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-4 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <InputField label="Client name" name="name" value={item?.name} required errors={errors?.name} />
      <InputField label="Website" name="website" value={item?.website} errors={errors?.website} />
      <UploadField label="Logo" name="logoUrl" defaultValue={item?.logoUrl ?? ""} required errors={errors?.logoUrl} />
      <InputField label="Display order" name="order" type="number" value={item?.order ?? 0} errors={errors?.order} />
      <label className="flex gap-2 text-sm font-bold"><input type="checkbox" name="visible" defaultChecked={item?.visible ?? true} /> Visible</label>
      <SubmitButton idleLabel="Save client" pendingLabel="Saving client..." />
    </form>
  );
}

export function CategoryForm({ item }: { item?: any }) {
  const [state, formAction] = useFormState(saveCategory, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-4 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <InputField label="Name" name="name" value={item?.name} required errors={errors?.name} />
      <InputField label="Slug" name="slug" value={item?.slug} required errors={errors?.slug} />
      <label className="flex gap-2 text-sm font-bold"><input type="checkbox" name="visible" defaultChecked={item?.visible ?? true} /> Visible as public filter</label>
      <SubmitButton idleLabel="Save category" pendingLabel="Saving category..." />
    </form>
  );
}

export function TagForm({ item }: { item?: any }) {
  const [state, formAction] = useFormState(saveTag, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="grid gap-4 rounded-lg bg-white p-5 shadow-sm" noValidate>
      <ActionFeedback result={state} />
      {item?.id ? <input type="hidden" name="id" value={item.id} /> : null}
      <InputField label="Name" name="name" value={item?.name} required errors={errors?.name} />
      <InputField label="Slug" name="slug" value={item?.slug} required errors={errors?.slug} />
      <SubmitButton idleLabel="Save tag" pendingLabel="Saving tag..." />
    </form>
  );
}
