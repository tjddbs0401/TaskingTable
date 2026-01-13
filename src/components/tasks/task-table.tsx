"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Task, TaskStatus } from "./types";
import { taskColumns } from "./task-columns";
import { TaskCreateDialog } from "./task-create-dialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type StatusTab = "ALL" | TaskStatus;

const isStatusTab = (v: string | null): v is StatusTab =>
  v === "ALL" || v === "OPEN" || v === "IN_PROGRESS" || v === "DONE";

export function TaskTable({ initialData }: { initialData: Task[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Keep latest query string in a ref (prevents replace loops)
  const searchRef = React.useRef(searchParams.toString());
  React.useEffect(() => {
    searchRef.current = searchParams.toString();
  }, [searchParams]);

  // URL -> initial state (only at mount)
  const initialQ = searchParams.get("q") ?? "";
  const initialStatusRaw = searchParams.get("status");
  const initialStatus: StatusTab = isStatusTab(initialStatusRaw) ? initialStatusRaw : "ALL";

  const [data, setData] = React.useState<Task[]>(initialData);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const [q, setQ] = React.useState(initialQ);
  const [statusTab, setStatusTab] = React.useState<StatusTab>(initialStatus);

  const columns = React.useMemo(
    () =>
      taskColumns(async (id, status) => {
        const prev = data;
        const target = data.find((t) => t.id === id);
        if (!target) return;

        // optimistic UI
        setData((cur) =>
            cur.map((t) =>
            t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
            )
        );

        try {
            const res = await fetch(`/api/tasks/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                status,
                version: target.version, // ✅ 핵심
            }),
            });

            if (res.status === 409) {
            const json = await res.json();
            const current = json?.current;

            // rollback
            setData(prev);

            // 가능하면 최신 row만 반영
            if (current?.id) {
                setData((cur) => cur.map((t) => (t.id === current.id ? current : t)));
            }

            alert("Conflict: someone updated this task. Row refreshed.");
            return;
            }

            if (!res.ok) throw new Error("Failed");

            const json = await res.json();
            const updated = json?.task;

            // 서버에서 version++ 된 최신 데이터로 row 교체
            if (updated?.id) {
            setData((cur) => cur.map((t) => (t.id === updated.id ? updated : t)));
            } else {
            setData(prev);
            }
        } catch {
            setData(prev);
            alert("Update failed (rolled back).");
        }
      }),

    [data]
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  // Apply initial status filter once
  React.useEffect(() => {
    if (statusTab === "ALL") table.getColumn("status")?.setFilterValue(undefined);
    else table.getColumn("status")?.setFilterValue(statusTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stable URL updater (NO searchParams dependency)
  const replaceUrl = React.useCallback(
    (next: { q?: string; status?: StatusTab }) => {
      const params = new URLSearchParams(searchRef.current);

      if (next.q !== undefined) {
        const v = next.q.trim();
        if (v) params.set("q", v);
        else params.delete("q");
      }

      if (next.status !== undefined) {
        if (next.status === "ALL") params.delete("status");
        else params.set("status", next.status);
      }

      const qs = params.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;

      // Prevent redundant replaces
      const current = searchRef.current ? `${pathname}?${searchRef.current}` : pathname;
      if (target !== current) router.replace(target);
    },
    [router, pathname]
  );

  // Debounce: q -> URL
  React.useEffect(() => {
    const t = setTimeout(() => replaceUrl({ q }), 250);
    return () => clearTimeout(t);
  }, [q, replaceUrl]);

  // Search filter (client-side)
  const filteredRows = table.getRowModel().rows.filter((r) =>
    r.original.title.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Input
            className="w-[280px]"
            placeholder="Search title..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Button
            variant="outline"
            onClick={() => {
              setQ("");
              replaceUrl({ q: "" });
            }}
          >
            Clear
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Tabs
            value={statusTab}
            onValueChange={(v) => {
              const next = (v as StatusTab) ?? "ALL";
              setStatusTab(next);

              if (next === "ALL") table.getColumn("status")?.setFilterValue(undefined);
              else table.getColumn("status")?.setFilterValue(next);

              replaceUrl({ status: next });
            }}
          >
            <TabsList>
              <TabsTrigger value="ALL">All</TabsTrigger>
              <TabsTrigger value="OPEN">Open</TabsTrigger>
              <TabsTrigger value="IN_PROGRESS">In Progress</TabsTrigger>
              <TabsTrigger value="DONE">Done</TabsTrigger>
            </TabsList>
          </Tabs>

          <TaskCreateDialog onCreated={(task) => setData((cur) => [task, ...cur])} />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {filteredRows.length ? (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-28 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    {data.length === 0 ? (
                      <>
                        <div className="font-medium text-foreground">No tasks yet</div>
                        <div className="text-sm">Create your first task to get started.</div>
                      </>
                    ) : (
                      <>
                        <div className="font-medium text-foreground">No results</div>
                        <div className="text-sm">Try adjusting filters or search keywords.</div>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
