import { statusLabels } from "@/data/projects";
import type { ProjectStatus } from "@/data/types";

/** Status is shown by shape and text as well as color. */
export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="status" data-status={status}>
      {statusLabels[status]}
    </span>
  );
}
