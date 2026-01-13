"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Task, TaskStatus } from "./types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const statusBadgeVariant = (s: TaskStatus) => {
  if (s === "DONE") return "secondary";
  if (s === "IN_PROGRESS") return "default";
  return "outline";
};

export const taskColumns = (onUpdateStatus: (id: string, status: TaskStatus) => void): ColumnDef<Task>[] => [
  {
    accessorKey: "title",
    header: "Title",
    cell: ({ row }) => <div className="max-w-[520px] truncate">{row.original.title}</div>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={statusBadgeVariant(row.original.status)}>{row.original.status}</Badge>,
  },
  { accessorKey: "tag", header: "Tag", cell: ({ row }) => row.original.tag ?? "-" },
  { accessorKey: "assignee", header: "Assignee", cell: ({ row }) => row.original.assignee ?? "-" },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => new Date(row.original.updatedAt).toLocaleString(),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const t = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              Update
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onUpdateStatus(t.id, "OPEN")}>OPEN</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onUpdateStatus(t.id, "IN_PROGRESS")}>IN_PROGRESS</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onUpdateStatus(t.id, "DONE")}>DONE</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
