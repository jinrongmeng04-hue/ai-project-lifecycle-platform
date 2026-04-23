"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";

export function ProjectFilterForm({ projects, value, basePath }: { projects: { id: string; projectName: string }[]; value: string; basePath: string }) {
  const router = useRouter();
  return (
    <Select value={value} onChange={(event) => router.push(`${basePath}?projectId=${event.target.value}`)}>
      {projects.map((project) => <option key={project.id} value={project.id}>{project.projectName}</option>)}
    </Select>
  );
}
