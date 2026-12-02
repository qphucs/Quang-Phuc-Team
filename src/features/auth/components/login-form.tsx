"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { signInSchema, type SignInInput } from "../schemas";

function signInErrorMessage(status: number | undefined): string {
  if (status === 429) return "Too many attempts. Please try again in 15 minutes.";
  if (status === 403) return "This account is locked. Please contact an admin.";
  if (status === 400 || status === 401 || status === 422) return "Incorrect email/username or password.";
  return "Something went wrong. Please try again.";
}

export function LoginForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const identifier = values.username.trim();
    try {
      const { error } = identifier.includes("@")
        ? await authClient.signIn.email({ email: identifier, password: values.password })
        : await authClient.signIn.username({ username: identifier, password: values.password });
      if (error) {
        setFormError(signInErrorMessage(error.status));
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setFormError(signInErrorMessage(undefined));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <Label htmlFor="username">Email or username</Label>
        <Input
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          autoFocus
          aria-invalid={Boolean(errors.username)}
          aria-describedby="username-error"
          {...register("username")}
        />
        <FieldError id="username-error">{errors.username?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby="password-error"
          {...register("password")}
        />
        <FieldError id="password-error">{errors.password?.message}</FieldError>
      </div>
      {formError ? (
        <p role="alert" className="rounded-sm bg-danger-tint px-3 py-2 text-sm text-danger-ink">
          {formError}
        </p>
      ) : null}
      <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? null : <LogIn aria-hidden />}
        Login
      </Button>
      <p className="text-center text-caption text-muted">No account? Ask an admin to create one for you.</p>
    </form>
  );
}
