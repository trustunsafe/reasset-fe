// Shared by the browser form and the server action: same rules, same messages.
import { z } from "zod";

const MSG = {
  fill: "Please add your name and mobile number.",
  mobile: "Please enter a valid 10-digit mobile number.",
  email: "Please enter a valid email address.",
  consent: "Please agree to be contacted so our team can call you back.",
};

const digits = (s: string) => s.replace(/\D/g, "");
/** 10-digit Indian mobile; tolerates a +91 or 0 prefix. */
const mobileDigits = (s: string) => digits(s).replace(/^(91|0)(\d{10})$/, "$2");
const EMAIL = /^\S+@\S+\.\S+$/;

// Stage 1: required fields. Stage 2: formats. Keeps the error order: missing, mobile, email, consent.
export const enquirySchema = z
  .object({
    propertyId: z.number().int().positive().max(2_147_483_647).nullable(),
    fullName: z.string().trim().min(1, MSG.fill).max(120, MSG.fill),
    mobile: z.string().trim().min(1, MSG.fill).max(20, MSG.mobile),
    email: z.string().trim().max(254, MSG.email).default(""),
    message: z.string().trim().max(2000).default(""),
    consent: z.boolean(),
  })
  .pipe(
    z.object({
      propertyId: z.number().nullable(),
      fullName: z.string(),
      mobile: z.string().transform(mobileDigits).pipe(z.string().regex(/^[6-9]\d{9}$/, MSG.mobile)),
      email: z.string().refine((e) => e === "" || EMAIL.test(e), MSG.email).transform((e) => e.toLowerCase()),
      message: z.string(),
      consent: z.literal(true, MSG.consent),
    }),
  );

export type EnquiryInput = z.input<typeof enquirySchema>;

/** First error message, or null when valid. */
export function firstError(r: { success: boolean; error?: { issues: { message: string }[] } }) {
  return r.success ? null : (r.error?.issues[0]?.message ?? MSG.fill);
}
