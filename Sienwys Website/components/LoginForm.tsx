"use client";

import { useFormState } from "react-dom";
import { ActionFeedback, FieldError, SubmitButton, fieldErrorId, resultValue } from "@/components/FormFeedback";
import { initialActionResult } from "@/lib/action-result";
import { loginAction } from "@/lib/actions";

export function LoginForm() {
  const [state, formAction] = useFormState(loginAction, initialActionResult);
  return (
    <form action={formAction} className="grid w-full max-w-md gap-5 rounded-lg border border-white/10 bg-white/[0.04] p-7" noValidate>
      <div><p className="eyebrow">Secure admin</p><h1 className="text-3xl font-black">Sign in to manage content</h1></div>
      <ActionFeedback result={state} />
      <label className="grid gap-2 font-bold">Email<input className="form-field" type="email" name="email" required defaultValue={resultValue(state, "email")} aria-invalid={Boolean(state.fieldErrors?.email?.length)} aria-describedby={state.fieldErrors?.email?.length ? fieldErrorId("email") : undefined} /><FieldError name="email" errors={state.fieldErrors?.email} /></label>
      <label className="grid gap-2 font-bold">Password<input className="form-field" type="password" name="password" required aria-invalid={Boolean(state.fieldErrors?.password?.length)} aria-describedby={state.fieldErrors?.password?.length ? fieldErrorId("password") : undefined} /><FieldError name="password" errors={state.fieldErrors?.password} /></label>
      <SubmitButton idleLabel="Log in" pendingLabel="Signing in..." className="button-primary" />
    </form>
  );
}
