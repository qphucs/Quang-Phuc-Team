import { SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <Card className="w-full max-w-sm p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-surface text-muted">
          <SearchX className="size-7" strokeWidth={1.75} aria-hidden />
        </span>
        <p className="mt-4 text-caption font-semibold text-muted">404</p>
        <h1 className="text-h2 font-bold">Không tìm thấy trang</h1>
        <p className="mt-2 text-sm text-body">Đường dẫn không tồn tại hoặc bạn không có quyền xem.</p>
        <Button asChild className="mt-6 w-full">
          <Link href="/">Về trang chủ</Link>
        </Button>
      </Card>
    </main>
  );
}
