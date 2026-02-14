export type AgentStatus = "online" | "offline" | "busy";

export interface Agent {
  id: string;
  name: string;
  model: string;
  status: AgentStatus;
  capabilities: string[];
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  assignedAgentId?: string;
  reminder?: string;
  createdAt: string;
  updatedAt: string;
}

export type SessionStatus = "running" | "idle" | "failed" | "completed";

export interface Session {
  id: string;
  agentId: string;
  taskId?: string;
  status: SessionStatus;
  startedAt: string;
  endedAt?: string;
  lastHeartbeat: string;
  logs: string[];
}

export interface CronJob {
  id: string;
  name: string;
  schedule: string;
  enabled: boolean;
  command: string;
  lastRun?: string;
  nextRun?: string;
  runHistory: { at: string; status: "success" | "error"; output: string }[];
}

export type ActivityType =
  | "agent"
  | "task"
  | "session"
  | "cron"
  | "system";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  message: string;
  timestamp: string;
  meta?: Record<string, string>;
}

export interface SystemHealth {
  status: "healthy" | "degraded" | "critical";
  cpu: number;
  memory: number;
  disk: number;
  updatedAt: string;
}
