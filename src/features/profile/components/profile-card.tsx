"use client";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Input, Label } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toaster";
import { formatDate } from "@/lib/format";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { setMyAvatar, updateOwnProfile } from "../actions";
import { uploadFile } from "@/lib/upload";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { updateOwnProfileSchema, type UpdateOwnProfileInput } from "../schemas";

type Props = {
  name: string;
  username: string;
  phone: string | null;
  contactEmail: string | null;
  facebookUrl: string | null;
  capcutId: string | null;
  image: string | null;
  roleLabel: string;
  joinedAt: Date;
};

export function ProfileCard({
  name,
  username,
  phone,
  contactEmail,
  facebookUrl,
  capcutId,
  image,
  roleLabel,
  joinedAt,
}: Props) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  return (
    <Card className="overflow-hidden p-0">
      <div className="relative h-28 overflow-hidden bg-linear-to-br from-brand-tint via-violet-tint to-pink-tint">
        <div aria-hidden className="absolute -top-10 -right-8 size-32 rounded-full bg-card/50 blur-2xl" />
        <div aria-hidden className="absolute -bottom-12 left-8 size-28 rounded-full bg-accent-cyan/30 blur-2xl" />
        <div className="absolute top-3 right-3">
          <Badge variant="brand">{roleLabel}</Badge>
        </div>
      </div>
      <div className="px-4 pb-4">
        <div className="relative -mt-9 flex items-end gap-3">
          <Avatar name={name} src={image} size={64} className="ring-4" />
          <div className="min-w-0 flex-1 pb-1">
            <p className="truncate text-h3 font-bold text-ink">{name}</p>
            <p className="truncate text-sm text-muted">@{username}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Tham gia {formatDate(joinedAt)}</Badge>
        </div>
        <dl className="mt-4 flex flex-col divide-y divide-line-soft rounded-md bg-surface/70 px-3 text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted">Số điện thoại</dt>
            <dd className="font-medium text-ink">{phone ?? "Chưa có"}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted">Email</dt>
            <dd className="max-w-[60%] truncate text-right font-medium text-ink" title={contactEmail ?? undefined}>
              {contactEmail ? (
                <a href={`mailto:${contactEmail}`} className="text-brand-ink hover:underline">
                  {contactEmail}
                </a>
              ) : (
                "Chưa có"
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted">Facebook</dt>
            <dd className="font-medium text-ink">
              {facebookUrl ? (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-ink hover:underline"
                >
                  Mở trang
                </a>
              ) : (
                "Chưa có"
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted">ID CapCut</dt>
            <dd className="max-w-[60%] truncate text-right font-medium text-ink" title={capcutId ?? undefined}>
              {capcutId ?? "Chưa có"}
            </dd>
          </div>
        </dl>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button asChild variant="secondary" loading={uploading}>
            <label className="cursor-pointer">
              <ImagePlus aria-hidden />
              Đổi ảnh
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  try {
                    const uploaded = await uploadFile(file, "avatar");
                    const result = await setMyAvatar({ fileId: uploaded.id });
                    if (!result.ok) throw new Error(result.error.message);
                    toast.success("Đã đổi ảnh đại diện.");
                    router.refresh();
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Không đổi được ảnh. Hãy thử lại.");
                  } finally {
                    setUploading(false);
                    e.target.value = "";
                  }
                }}
              />
            </label>
          </Button>
          <Button variant="secondary" onClick={() => setOpen(true)}>
            <Pencil aria-hidden />
            Sửa hồ sơ
          </Button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen} title="Sửa hồ sơ">
        <EditProfileForm
          defaults={{
            name,
            phone: phone ?? "",
            contactEmail: contactEmail ?? "",
            facebookUrl: facebookUrl ?? "",
            capcutId: capcutId ?? "",
          }}
          onSaved={async () => {
            await queryClient.invalidateQueries();
            router.refresh();
            setOpen(false);
          }}
        />
      </Sheet>
    </Card>
  );
}

function EditProfileForm({
  defaults,
  onSaved,
}: {
  defaults: { name: string; phone: string; contactEmail: string; facebookUrl: string; capcutId: string };
  onSaved: () => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateOwnProfileInput>({ resolver: zodResolver(updateOwnProfileSchema), defaultValues: defaults });

  const onSubmit = handleSubmit(async (values) => {
    const result = await updateOwnProfile(values);
    if (!result.ok) {
      const fields = result.error.fields ?? {};
      for (const [name, message] of Object.entries(fields)) {
        setError(name as keyof UpdateOwnProfileInput, { message });
      }
      if (Object.keys(fields).length === 0) toast.error(result.error.message);
      return;
    }
    toast.success("Đã lưu hồ sơ.");
    await onSaved();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <Label htmlFor="profile-name">Họ tên</Label>
        <Input id="profile-name" aria-invalid={Boolean(errors.name)} {...register("name")} />
        <FieldError>{errors.name?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="profile-phone">Số điện thoại</Label>
        <Input
          id="profile-phone"
          type="tel"
          inputMode="tel"
          aria-invalid={Boolean(errors.phone)}
          {...register("phone")}
        />
        <FieldError>{errors.phone?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="profile-email">Email liên hệ</Label>
        <Input
          id="profile-email"
          type="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          aria-invalid={Boolean(errors.contactEmail)}
          {...register("contactEmail")}
        />
        <FieldError>{errors.contactEmail?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="profile-facebook">Facebook</Label>
        <Input
          id="profile-facebook"
          type="url"
          inputMode="url"
          placeholder="https://facebook.com/tenban"
          autoCapitalize="none"
          autoCorrect="off"
          aria-invalid={Boolean(errors.facebookUrl)}
          {...register("facebookUrl")}
        />
        <FieldError>{errors.facebookUrl?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="profile-capcut-id">ID CapCut</Label>
        <Input
          id="profile-capcut-id"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="vd: 1234567890"
          aria-invalid={Boolean(errors.capcutId)}
          {...register("capcutId")}
        />
        <FieldError>{errors.capcutId?.message}</FieldError>
      </div>
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        Lưu hồ sơ
      </Button>
    </form>
  );
}
