"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-danger-tint text-danger-ink">
          <AlertTriangle className="size-7" strokeWidth={1.75} aria-hidden />
        </span>
        <h1 className="mt-4 text-h2 font-bold">Có lỗi xảy ra</h1>
        <p className="mt-2 text-sm text-body">Trang này chưa tải được. Thử lại hoặc quay về trang chủ.</p>
        <div className="mt-6 flex flex-col gap-2">
          <Button onClick={() => retry()}>Thử lại</Button>
          <Button variant="secondary" asChild>
            <Link href="/">Về trang chủ</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
