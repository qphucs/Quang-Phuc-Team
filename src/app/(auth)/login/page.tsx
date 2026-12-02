import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/login-form";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Login" };

export default async function SignInPage() {
  const session = await getSession();
  if (session) redirect(session.user.mustChangePassword ? "/change-password" : "/");

  return (
    <>
      <h1 className="text-h1 font-bold">Login</h1>
      <p className="mt-1.5 mb-6 text-sm text-body">Sign in with the account your admin created.</p>
      <LoginForm />
    </>
  );
}
