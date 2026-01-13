import { headers } from "next/headers";
import { TaskTable } from "@/components/tasks/task-table";

export default async function TasksPage() {
  const h = await headers();
  const host = h.get("host");
  const proto = process.env.NODE_ENV === "development" ? "http" : "https";

  const res = await fetch(`${proto}://${host}/api/tasks`, { cache: "no-store" });
  const data = await res.json();

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
            <p className="text-sm text-muted-foreground">
              Filter, search, and update status.
            </p>
          </div>

          {/* Content card */}
          <div className="rounded-xl border bg-background p-4 shadow-sm sm:p-6">
            <TaskTable initialData={data.tasks ?? []} />
          </div>
        </div>
      </div>
    </div>
  );
}
