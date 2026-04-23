"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DndContext, useDraggable, useDroppable, type DragEndEvent } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, GripVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { taskStatusLabels } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export type TaskBoardItem = {
  id: string;
  title: string;
  status: string;
  progress: number;
  projectId: string;
  projectName: string;
  ownerName: string;
  department: string;
  priority: string;
  dueDate: string;
  riskTag?: string;
};

const priorityLabels: Record<string, string> = {
  low: "低",
  medium: "中",
  high: "高",
  urgent: "紧急",
};

export function TasksBoard({ tasks }: { tasks: TaskBoardItem[] }) {
  const router = useRouter();
  const columns = Object.keys(taskStatusLabels);

  async function onDragEnd(event: DragEndEvent) {
    const taskId = String(event.active.id);
    const status = event.over?.id ? String(event.over.id) : null;
    if (!status || !columns.includes(status)) return;
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  return (
    <DndContext onDragEnd={onDragEnd}>
      <div className="grid gap-4 xl:grid-cols-5">
        {columns.map((status) => (
          <TaskColumn key={status} status={status} tasks={tasks.filter((task) => task.status === status)} />
        ))}
      </div>
    </DndContext>
  );
}

function TaskColumn({ status, tasks }: { status: string; tasks: TaskBoardItem[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <Card className={isOver ? "border-cyan-300 bg-cyan-50" : "min-h-80"}>
      <CardHeader title={`${taskStatusLabels[status]} (${tasks.length})`} />
      <CardContent ref={setNodeRef} className="min-h-64 space-y-3">
        {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
      </CardContent>
    </Card>
  );
}

function TaskCard({ task }: { task: TaskBoardItem }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });
  const style = { transform: CSS.Translate.toString(transform) };
  const risky = task.priority === "high" || task.priority === "urgent" || task.status === "blocked";

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? "opacity-60" : ""}>
      <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-start gap-2">
          <button className="mt-0.5 text-slate-400 hover:text-slate-700" {...listeners} {...attributes} aria-label="拖拽任务">
            <GripVertical className="size-4" />
          </button>
          <div className="min-w-0 flex-1">
            <Link href={`/tasks/${task.id}`} className="line-clamp-2 text-sm font-medium text-slate-950 hover:text-cyan-700">
              {task.title}
            </Link>
            <p className="mt-1 line-clamp-1 text-xs text-slate-500">{task.projectName}</p>
          </div>
          {risky ? <AlertTriangle className="size-4 shrink-0 text-amber-600" /> : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge className="bg-slate-50 text-slate-600 ring-slate-200">{task.ownerName}</Badge>
          <Badge className="bg-slate-50 text-slate-600 ring-slate-200">{task.department}</Badge>
          <Badge className={risky ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200"}>
            {priorityLabels[task.priority]}
          </Badge>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>{formatDate(task.dueDate)}</span>
          <span>{task.progress}%</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-slate-100">
          <div className="h-1.5 rounded-full bg-cyan-600" style={{ width: `${task.progress}%` }} />
        </div>
      </div>
    </div>
  );
}
