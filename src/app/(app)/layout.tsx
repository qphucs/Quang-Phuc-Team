import { GuestFriendlyShell } from "@/components/layout/signed-in-shell";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <GuestFriendlyShell>{children}</GuestFriendlyShell>;
}
