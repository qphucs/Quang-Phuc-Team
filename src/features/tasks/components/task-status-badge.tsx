import { Badge } from "@/components/ui/badge";
import { TASK_STATUS_LABEL, type TaskStatus } from "../schemas";

const VARIANTS: Record<TaskStatus, "neutral" | "brand" | "warning" | "success" | "danger"> = {
  assigned: "neutral",
  in_progress: "brand",
  submitted: "warning",
  approved: "success",
  rejected: "danger",
  cancelled: "neutral",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <Badge variant={VARIANTS[status]}>{TASK_STATUS_LABEL[status]}</Badge>;
}
