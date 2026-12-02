"use client";
import { useQuery } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";
import { unwrap } from "@/lib/result";
import { getAllDownloads } from "../actions";
import { KIND_LABEL, type DownloadKindLabel } from "../types";

type StatusFilter = "all" | "ok" | "failed";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "ok", label: "Thành công" },
  { value: "failed", label: "Lỗi" },
];

/** Team-wide download log for admins (docs/04-architecture.md §5). Refreshes every minute. */
export function DownloadLog() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const query = useQuery({
    queryKey: ["download-log"],
    queryFn: async () => unwrap(await getAllDownloads({})),
    refetchInterval: 60_000,
  });

  const rows = useMemo(() => query.data ?? [], [query.data]);
  const counts = useMemo(() => {
    const ok = rows.filter((row) => row.status === "ok").length;
    return { all: rows.length, ok, failed: rows.length - ok };
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((row) => {
      if (status === "ok" && row.status !== "ok") return false;
      if (status === "failed" && row.status === "ok") return false;
      if (!needle) return true;
      return [row.userName, row.username, row.title, row.sourceUrl]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(needle));
    });
  }, [rows, q, status]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-h1 font-bold">Nhật ký tải</h1>
        <p className="mt-1 text-sm text-body">
          {rows.length > 0
            ? `${rows.length} lượt gần nhất · ${counts.ok} thành công · ${counts.failed} lỗi`
            : "100 lượt tải gần nhất của cả team."}
        </p>
      </div>

      {query.isPending ? (
        <Skeleton className="h-64 w-full rounded-lg" />
      ) : query.isError ? (
        <Card>
          <p role="alert" className="text-sm text-danger-ink">
            {query.error.message}
          </p>
        </Card>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState icon={Download} text="Chưa có lượt tải nào." />
        </Card>
      ) : (
        <>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo thành viên, tên video hoặc link"
              aria-label="Tìm lượt tải"
              className="rounded-full pl-11"
            />
          </div>

          <div role="group" aria-label="Lọc theo trạng thái" className="flex gap-2">
            {STATUS_FILTERS.map((f) => (
              <Chip key={f.value} active={status === f.value} onClick={() => setStatus(f.value)}>
                {f.label}
                <span className={status === f.value ? "ml-1.5 text-bg/70" : "ml-1.5 text-muted"}>
                  {counts[f.value]}
                </span>
              </Chip>
            ))}
          </div>

          {filtered.length === 0 ? (
            <Card>
              <EmptyState icon={Download} text="Không có lượt tải nào phù hợp." />
            </Card>
          ) : (
            <Card className="p-0">
              <ul className="divide-y divide-line-soft">
                {filtered.map((row) => {
                  const kind = row.kind as DownloadKindLabel;
                  return (
                    <li key={row.id} className="flex items-start gap-3 px-4 py-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xs bg-surface text-ink">
                        <Download className="size-4" aria-hidden />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate text-sm font-semibold text-ink">{row.userName}</span>
                          <Badge variant={row.status === "ok" ? "success" : "danger"}>
                            {row.status === "ok" ? KIND_LABEL[kind] : "Lỗi"}
                          </Badge>
                        </div>
                        <p className="truncate text-sm text-body">{row.title || row.sourceUrl}</p>
                        <p className="text-caption text-muted">
                          @{row.username} · {formatDateTime(row.createdAt)}
                          {row.error ? ` · ${row.error}` : ""}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
