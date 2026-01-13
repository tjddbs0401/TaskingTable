import { NextResponse } from "next/server";
import type { Task } from "@/components/tasks/types";

let tasks: Task[] = [
  {
    id: "t1",
    title: "Set up routing + layout",
    status: "OPEN",
    tag: "setup",
    assignee: "You",
    updatedAt: new Date().toISOString(),
    version: 1,
  },
  {
    id: "t2",
    title: "Build tasks table UI",
    status: "IN_PROGRESS",
    tag: "frontend",
    assignee: "You",
    updatedAt: new Date().toISOString(),
    version: 1,
  },
  {
    id: "t3",
    title: "Add create task dialog",
    status: "DONE",
    tag: "frontend",
    assignee: "You",
    updatedAt: new Date().toISOString(),
    version: 1,
  },
];

export async function GET() {
  return NextResponse.json({ tasks });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const title = String(body?.title ?? "").trim();
  const tag = body?.tag ? String(body.tag).trim() : undefined;
  const assignee = body?.assignee ? String(body.assignee).trim() : "You";

  if (!title) return NextResponse.json({ error: "title is required" }, { status: 400 });

  const task: Task = {
    id: `t_${Math.random().toString(36).slice(2, 9)}`,
    title,
    status: "OPEN",
    tag: tag || undefined,
    assignee: assignee || undefined,
    updatedAt: new Date().toISOString(),
    version: 1,
  };

  tasks = [task, ...tasks];
  return NextResponse.json({ task }, { status: 201 });
}

// PATCH 라우트에서 공유
export function _tasksStore() {
  return {
    get: () => tasks,
    set: (next: Task[]) => (tasks = next),
  };
}
