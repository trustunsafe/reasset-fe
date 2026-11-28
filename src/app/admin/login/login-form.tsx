"use client";

import { useActionState, useEffect } from "react";
import { FormError } from "@/components/form-bits";
import { Turnstile } from "@/components/turnstile";
import { btnPrimary, field, input } from "@/components/ui";
import { login } from "@/lib/admin-actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const failed = state && !state.ok ? state : null;
  useEffect(() => {
    if (state?.ok) window.location.assign("/admin"); // full load, see login()
  }, [state]);
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className={field}>Email<input name="email" type="email" autoComplete="username" required defaultValue={failed?.email} className={input} /></label>
      <label className={field}>Password<input name="password" type="password" autoComplete="current-password" required className={input} /></label>
      {/* Turnstile's widget adds a hidden cf-turnstile-response input to this form. Remounts after each failed attempt. */}
      <Turnstile key={failed?.attempt ?? 0} onToken={() => {}} />
      <FormError>{failed?.error}</FormError>
      <button type="submit" disabled={pending || !!state?.ok} className={btnPrimary}>
        {pending || state?.ok ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
