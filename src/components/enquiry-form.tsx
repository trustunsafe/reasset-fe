"use client";

import { useState, useTransition } from "react";
import { submitEnquiry } from "@/lib/actions";
import { enquirySchema, firstError } from "@/lib/validation";
import { Consent, FormError, Success } from "./form-bits";
import { Turnstile, turnstileEnabled } from "./turnstile";
import { btnPrimary, field, input } from "./ui";

export function EnquiryForm({ propertyId = null, submitLabel = "Request a call back" }: { propertyId?: number | null; submitLabel?: string }) {
  const [f, setF] = useState({ fullName: "", mobile: "", email: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  if (done) return <Success title={`Thank you, ${done}.`}>Our team will call you shortly.</Success>;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...f, consent, propertyId };
    const err = firstError(enquirySchema.safeParse(data));
    if (err) return setError(err);
    if (turnstileEnabled && !token) return setError("Please complete the verification below.");
    setError("");
    start(async () => {
      const r = await submitEnquiry(data, token);
      if (r.ok) return setDone(r.firstName);
      setError(r.error);
      setToken("");
      setAttempt((n) => n + 1);
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <label className={field}>Full name<input value={f.fullName} onChange={set("fullName")} autoComplete="name" className={input} required /></label>
      <label className={field}>Mobile<input value={f.mobile} onChange={set("mobile")} inputMode="tel" autoComplete="tel-national" className={input} required /></label>
      <label className={field}>
        <span>Email <span className="font-normal text-muted">(optional)</span></span>
        <input value={f.email} onChange={set("email")} type="email" autoComplete="email" className={input} />
      </label>
      <label className={field}>
        <span>Message <span className="font-normal text-muted">(optional)</span></span>
        <textarea value={f.message} onChange={set("message")} rows={3} className={`${input} h-auto! resize-y py-3`}
          placeholder={propertyId ? "e.g. I'd like to inspect this property" : "What are you looking for? Area, budget, type…"} />
      </label>
      <Consent checked={consent} onChange={setConsent} />
      <Turnstile key={attempt} onToken={setToken} />
      <FormError>{error}</FormError>
      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>{pending ? "Sending…" : submitLabel}</button>
    </form>
  );
}
