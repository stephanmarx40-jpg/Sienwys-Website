"use client";

import { useFormState } from "react-dom";
import {
  ActionFeedback,
  FieldError,
  SubmitButton,
  fieldErrorId,
  resultChecked,
  resultValue,
} from "@/components/FormFeedback";
import { initialActionResult } from "@/lib/action-result";
import { submitQuote } from "@/lib/actions";

function Field({
  label,
  name,
  type = "text",
  required = false,
  defaultValue,
  accept,
  errors,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  accept?: string;
  errors?: string[];
}) {
  return (
    <label className="grid gap-2 font-bold">
      {label}
      <input
        className="form-field"
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue}
        accept={accept}
        aria-invalid={Boolean(errors?.length)}
        aria-describedby={errors?.length ? fieldErrorId(name) : undefined}
      />
      <FieldError name={name} errors={errors} />
    </label>
  );
}

export function QuoteForm({ source }: { source: string }) {
  const [state, formAction] = useFormState(submitQuote, initialActionResult);
  const errors = state.fieldErrors;
  const enquiryType = source.startsWith("service:")
    ? "SERVICE"
    : source.startsWith("project:")
      ? "PROJECT"
      : source.startsWith("print:")
        ? "PRINT"
        : "QUOTE";
  return (
    <form
      action={formAction}
      className="form-shell mt-12 grid gap-8 p-6 sm:p-8"
      encType="multipart/form-data"
      noValidate
    >
      <ActionFeedback result={state} />
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="enquiryType" value={enquiryType} />
      <fieldset className="form-chapter grid gap-4 md:grid-cols-2">
        <legend className="mb-2 text-2xl font-black">1. Contact details</legend>
        <Field
          label="Full name"
          name="fullName"
          required
          defaultValue={resultValue(state, "fullName")}
          errors={errors?.fullName}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          defaultValue={resultValue(state, "email")}
          errors={errors?.email}
        />
        <Field
          label="Phone number"
          name="phone"
          defaultValue={resultValue(state, "phone")}
          errors={errors?.phone}
        />
        <Field
          label="Company name"
          name="companyName"
          defaultValue={resultValue(state, "companyName")}
          errors={errors?.companyName}
        />
      </fieldset>
      <fieldset className="form-chapter grid gap-4 md:grid-cols-2">
        <legend className="mb-2 text-2xl font-black">2. Service requirements</legend>
        <label className="grid gap-2 font-bold">
          Required service
          <select
            className="form-field"
            name="requiredService"
            required
            defaultValue={resultValue(state, "requiredService", "Mining videography")}
            aria-invalid={Boolean(errors?.requiredService?.length)}
            aria-describedby={
              errors?.requiredService?.length ? fieldErrorId("requiredService") : undefined
            }
          >
            <option>Mining videography</option>
            <option>Industrial photography</option>
            <option>Drone videography</option>
            <option>Corporate marketing content</option>
            <option>Boardroom prints</option>
          </select>
          <FieldError name="requiredService" errors={errors?.requiredService} />
        </label>
        <Field
          label="Number of deliverables"
          name="deliverables"
          defaultValue={resultValue(state, "deliverables")}
          errors={errors?.deliverables}
        />
        <Field
          label="Project location"
          name="projectLocation"
          defaultValue={resultValue(state, "projectLocation")}
          errors={errors?.projectLocation}
        />
        <Field
          label="Preferred project date"
          name="preferredDate"
          type="date"
          defaultValue={resultValue(state, "preferredDate")}
          errors={errors?.preferredDate}
        />
      </fieldset>
      <fieldset className="form-chapter grid gap-4 md:grid-cols-2">
        <legend className="mb-2 text-2xl font-black">3. Budget, context and attachment</legend>
        <Field
          label="Estimated budget"
          name="estimatedBudget"
          defaultValue={resultValue(state, "estimatedBudget")}
          errors={errors?.estimatedBudget}
        />
        <Field
          label="Attachment"
          name="attachment"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          errors={errors?.attachment}
        />
        <label className="grid gap-2 font-bold md:col-span-2">
          Project description
          <textarea
            className="form-field"
            name="description"
            rows={6}
            required
            defaultValue={resultValue(state, "description")}
            aria-invalid={Boolean(errors?.description?.length)}
            aria-describedby={errors?.description?.length ? fieldErrorId("description") : undefined}
          />
          <FieldError name="description" errors={errors?.description} />
        </label>
      </fieldset>
      <fieldset className="form-chapter grid gap-4">
        <legend className="mb-2 text-2xl font-black">4. Review and submit</legend>
        <label className="flex items-start gap-3 text-sm text-ash">
          <input
            className="mt-1"
            type="checkbox"
            name="consent"
            defaultChecked={resultChecked(state, "consent")}
            aria-invalid={Boolean(errors?.consent?.length)}
            aria-describedby={errors?.consent?.length ? fieldErrorId("consent") : undefined}
          />
          I consent to Sienwys storing this enquiry and contacting me about the project.
        </label>
        <FieldError name="consent" errors={errors?.consent} />
        <SubmitButton idleLabel="Submit quote request" pendingLabel="Submitting request..." />
      </fieldset>
    </form>
  );
}

export function ContactForm() {
  const [state, formAction] = useFormState(submitQuote, initialActionResult);
  const errors = state.fieldErrors;
  return (
    <form action={formAction} className="form-shell grid gap-5 p-6 sm:p-8" noValidate>
      <ActionFeedback result={state} />
      <input type="hidden" name="source" value="contact-page" />
      <input type="hidden" name="enquiryType" value="GENERAL" />
      <Field
        label="Full name"
        name="fullName"
        defaultValue={resultValue(state, "fullName")}
        required
        errors={errors?.fullName}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        defaultValue={resultValue(state, "email")}
        required
        errors={errors?.email}
      />
      <Field
        label="Phone"
        name="phone"
        defaultValue={resultValue(state, "phone")}
        errors={errors?.phone}
      />
      <Field
        label="Subject"
        name="requiredService"
        defaultValue={resultValue(state, "requiredService", "General enquiry")}
        required
        errors={errors?.requiredService}
      />
      <label className="grid gap-2 font-bold">
        Message
        <textarea
          className="form-field"
          name="description"
          rows={6}
          required
          defaultValue={resultValue(state, "description")}
          aria-invalid={Boolean(errors?.description?.length)}
          aria-describedby={errors?.description?.length ? fieldErrorId("description") : undefined}
        />
        <FieldError name="description" errors={errors?.description} />
      </label>
      <label className="flex items-start gap-3 text-sm text-ash">
        <input
          className="mt-1"
          type="checkbox"
          name="consent"
          defaultChecked={resultChecked(state, "consent")}
          aria-invalid={Boolean(errors?.consent?.length)}
          aria-describedby={errors?.consent?.length ? fieldErrorId("consent") : undefined}
        />{" "}
        I consent to Sienwys storing this enquiry and contacting me.
      </label>
      <FieldError name="consent" errors={errors?.consent} />
      <SubmitButton idleLabel="Send message" pendingLabel="Sending message..." />
    </form>
  );
}
