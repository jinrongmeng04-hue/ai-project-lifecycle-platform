"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { taskStatusLabels } from "@/lib/constants";

export function TaskStatusEditor({ taskId, status }: { taskId: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  async function save() {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: value }),
    });
    router.refresh();
  }
  return (
    <div className="flex gap-2">
      <Select value={value} onChange={(event) => setValue(event.target.value)}>
        {Object.entries(taskStatusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </Select>
      <Button onClick={save}>更新状态</Button>
    </div>
  );
}

export function TaskCommentForm({ taskId }: { taskId: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  async function submit() {
    if (!content.trim()) return;
    await fetch(`/api/tasks/${taskId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    setContent("");
    router.refresh();
  }
  return (
    <div className="space-y-3">
      <Textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="输入任务评论、风险说明或处理记录" />
      <Button onClick={submit}>提交评论</Button>
    </div>
  );
}

export function DeleteTaskButton({ taskId }: { taskId: string }) {
  const router = useRouter();
  async function remove() {
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    router.push("/tasks");
    router.refresh();
  }
  return <Button variant="danger" onClick={remove}>删除任务</Button>;
}
