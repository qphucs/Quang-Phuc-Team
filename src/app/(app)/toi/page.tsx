import { ChevronRight, ClipboardList, KeyRound, LayoutDashboard } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { MyChannels } from "@/features/profile/components/my-channels";
import { CompletedLessonsCard, MyLearningCard, SavedLessonsCard } from "@/features/profile/components/my-learning-card";
import { ProfileCard } from "@/features/profile/components/profile-card";
import { getMyProfileOverview } from "@/features/profile/service";
import { InstallAppCard } from "@/features/pwa/components/install-app-card";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { COPY } from "@/lib/copy";
import { can, isRole, ROLE_LABELS } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Tôi" };

const rowClass = "flex min-h-14 items-center gap-3 px-4 text-ink transition-colors active:bg-surface/70";

export default async function MePage() {
  const user = await requireUser();
  const overview = await getMyProfileOverview(user.id);
  const roleLabel = isRole(user.role) ? ROLE_LABELS[user.role] : "";
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Tôi" />
      <ProfileCard
        name={user.name}
        username={user.username ?? ""}
        phone={user.phone ?? null}
        contactEmail={user.contactEmail ?? null}
        facebookUrl={user.facebookUrl ?? null}
        capcutId={user.capcutId ?? null}
        image={user.image ?? null}
        roleLabel={roleLabel}
        joinedAt={overview.joinedAt ?? user.createdAt}
      />

      <MyLearningCard
        levels={overview.levels}
        currentLevelId={overview.currentLevelId}
        completedCount={overview.completedCount}
        savedCount={overview.saved.length}
      />

      <SavedLessonsCard lessons={overview.saved} />

      <CompletedLessonsCard lessons={overview.completed} />

      <MyChannels />

      <InstallAppCard />

      <Card className="divide-y divide-line-soft overflow-hidden p-0">
        {can(user, "task:use") ? (
          <Link href="/viec" className={rowClass}>
            <span className="flex size-9 items-center justify-center rounded-xs bg-surface text-ink">
              <ClipboardList className="size-4" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="flex-1 text-sm font-semibold">Việc của tôi</span>
            <ChevronRight className="size-5 text-muted" aria-hidden />
          </Link>
        ) : null}
        <Link href="/change-password" className={rowClass}>
          <span className="flex size-9 items-center justify-center rounded-xs bg-surface text-ink">
            <KeyRound className="size-4" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="flex-1 text-sm font-semibold">Đổi mật khẩu</span>
          <ChevronRight className="size-5 text-muted" aria-hidden />
        </Link>
        {can(user, "member:manage") ? (
          <Link href="/quan-tri" className={rowClass}>
            <span className="flex size-9 items-center justify-center rounded-xs bg-surface text-ink">
              <LayoutDashboard className="size-4" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="flex-1 text-sm font-semibold">{COPY.admin}</span>
            <ChevronRight className="size-5 text-muted" aria-hidden />
          </Link>
        ) : null}
      </Card>

      <SignOutButton className="w-full" />
    </div>
  );
}
