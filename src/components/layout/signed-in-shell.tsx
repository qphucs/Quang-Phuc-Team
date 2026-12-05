import "server-only";
import type { ReactNode } from "react";
import { can, isRole, ROLE_LABELS, type Permission } from "@/lib/permissions";
import { getOptionalUser, requirePermission, requireUser } from "@/lib/session";
import { AppShell, type ShellUser } from "./app-shell";
import { SignedInProvider } from "./signed-in-context";

function toShellUser(user: { name: string; image?: string | null; role?: string | null }): ShellUser {
  return { name: user.name, image: user.image, roleLabel: isRole(user.role) ? ROLE_LABELS[user.role] : "" };
}

/** Server wrapper for member/admin pages: requires a session (and optional permission). */
export async function SignedInShell({ permission, children }: { permission?: Permission; children: ReactNode }) {
  const user = permission ? await requirePermission(permission) : await requireUser();
  return (
    <SignedInProvider signedIn>
      <AppShell user={toShellUser(user)} isAdmin={can(user, "member:manage")} isOwner={user.role === "owner"}>
        {children}
      </AppShell>
    </SignedInProvider>
  );
}

/** Server wrapper for the public app area: guests may enter; the shell adapts to who is viewing. */
export async function GuestFriendlyShell({ children }: { children: ReactNode }) {
  const user = await getOptionalUser();
  return (
    <SignedInProvider signedIn={user !== null}>
      <AppShell
        user={user ? toShellUser(user) : null}
        isAdmin={user ? can(user, "member:manage") : false}
        isOwner={user?.role === "owner"}
      >
        {children}
      </AppShell>
    </SignedInProvider>
  );
}
