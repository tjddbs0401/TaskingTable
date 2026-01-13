import { NextResponse } from "next/server";
import { _tasksStore } from "../route";
import type { TaskStatus } from "@/components/tasks/types";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => ({}));
  const status = body?.status as TaskStatus | undefined;
  const version = body?.version as number | undefined;

  if (!status || typeof version !== "number") {
    return NextResponse.json({ error: "status and version are required" }, { status: 400 });
  }

  const store = _tasksStore();
  const tasks = store.get();
  const idx = tasks.findIndex((t) => t.id === params.id);

  if (idx === -1) return NextResponse.json({ error: "not found" }, { status: 404 });

  const current = tasks[idx];

  // ✅ optimistic locking
  if (version !== current.version) {
    return NextResponse.json({ error: "conflict", current }, { status: 409 });
  }

  const updated = {
    ...current,
    status,
    version: current.version + 1,
    updatedAt: new Date().toISOString(),
  };

  const next = [...tasks];
  next[idx] = updated;
  store.set(next);

  return NextResponse.json({ task: updated });
}
