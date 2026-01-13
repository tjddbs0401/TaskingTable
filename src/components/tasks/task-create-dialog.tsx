"use client";

import * as React from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Task } from "./types";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(140, "Keep it under 140 chars"),
  tag: z.string().max(32).optional(),
  assignee: z.string().max(48).optional(),
});

export function TaskCreateDialog({ onCreated }: { onCreated: (task: Task) => void }) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [tag, setTag] = React.useState("");
  const [assignee, setAssignee] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const reset = () => {
    setTitle("");
    setTag("");
    setAssignee("");
    setError(null);
    setLoading(false);
  };

  const submit = async () => {
    setError(null);

    const parsed = schema.safeParse({
      title,
      tag: tag.trim() ? tag.trim() : undefined,
      assignee: assignee.trim() ? assignee.trim() : undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to create");

      onCreated(json.task);
      setOpen(false);
      reset();
    } catch (e: any) {
      setError(e?.message ?? "Failed to create");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button>Create task</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g. Add URL-synced filters"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tag">Tag (optional)</Label>
              <Input id="tag" placeholder="frontend" value={tag} onChange={(e) => setTag(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignee">Assignee (optional)</Label>
              <Input id="assignee" placeholder="You" value={assignee} onChange={(e) => setAssignee(e.target.value)} />
            </div>
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
