import { useMemo, useState } from "react";
import type { Agent, Task, TaskPriority, TaskStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  tasks: Task[];
  agents: Agent[];
  onCreate: (payload: Omit<Task, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onMove: (id: string, status: TaskStatus) => Promise<void>;
}

const columns: { key: TaskStatus; label: string }[] = [
  { key: "todo", label: "Todo" },
  { key: "in_progress", label: "In Progress" },
  { key: "done", label: "Done" }
];

const priorityVariant: Record<TaskPriority, "secondary" | "warning" | "danger" | "default"> = {
  low: "secondary",
  medium: "default",
  high: "warning",
  critical: "danger"
};

export function TaskKanban({ tasks, agents, onCreate, onMove }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [assignedAgentId, setAssignedAgentId] = useState(agents[0]?.id ?? "");

  const grouped = useMemo(() => {
    return {
      todo: tasks.filter((task) => task.status === "todo"),
      in_progress: tasks.filter((task) => task.status === "in_progress"),
      done: tasks.filter((task) => task.status === "done")
    };
  }, [tasks]);

  async function submit() {
    if (!title.trim()) return;
    await onCreate({
      title,
      description,
      status: "todo",
      priority,
      dueDate: dueDate || undefined,
      assignedAgentId: assignedAgentId || undefined,
      reminder: dueDate ? new Date(`${dueDate}T09:00:00`).toISOString() : undefined
    });
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Management (Kanban)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-5">
          <Input placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="Due date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <Select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
              { value: "critical", label: "Critical" }
            ]}
          />
          <Select
            value={assignedAgentId}
            onChange={(e) => setAssignedAgentId(e.target.value)}
            options={[
              { value: "", label: "Unassigned" },
              ...agents.map((agent) => ({ value: agent.id, label: agent.name }))
            ]}
          />
          <Button onClick={submit}>Create Task</Button>
        </div>
        <Textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />

        <div className="grid gap-3 lg:grid-cols-3">
          {columns.map((column) => (
            <div key={column.key} className="rounded-md border bg-muted/40 p-3">
              <h4 className="mb-3 font-semibold">{column.label}</h4>
              <div className="space-y-2">
                {grouped[column.key].map((task) => (
                  <div key={task.id} className="rounded-md border bg-card p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-medium">{task.title}</p>
                      <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
                    </div>
                    <p className="mb-2 text-xs text-muted-foreground">{task.description}</p>
                    <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Due: {task.dueDate ?? "n/a"}</span>
                      <span>
                        Agent: {agents.find((agent) => agent.id === task.assignedAgentId)?.name ?? "unassigned"}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {task.status !== "todo" && (
                        <Button size="sm" variant="outline" onClick={() => onMove(task.id, "todo")}>Todo</Button>
                      )}
                      {task.status !== "in_progress" && (
                        <Button size="sm" variant="outline" onClick={() => onMove(task.id, "in_progress")}>In Progress</Button>
                      )}
                      {task.status !== "done" && (
                        <Button size="sm" variant="outline" onClick={() => onMove(task.id, "done")}>Done</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
