import type { Metadata } from "next";
import { Brand } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Team sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6">
      <div className="flex w-full max-w-[400px] flex-col gap-6 rounded-panel bg-white p-8">
        <Brand width={150} />
        <h1 className="m-0 font-heading text-2xl font-bold">Team sign in</h1>
        <LoginForm />
      </div>
    </div>
  );
}
