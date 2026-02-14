"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityFeed } from "@/components/activity-feed";
import { AgentManagement } from "@/components/agent-management";
import { CronManager } from "@/components/cron-manager";
import { OrchestrationPanel } from "@/components/orchestration-panel";
import { OverviewCards } from "@/components/overview-cards";
import { SessionMonitor } from "@/components/session-monitor";
import { SystemHealthCard } from "@/components/system-health-card";
import { TaskKanban } from "@/components/task-kanban";
import { openClawConfig } from "@/lib/config";
import type { ActivityEvent, Agent, CronJob, Session, SystemHealth, Task } from "@/types";

interface OverviewResponse {
  activeAgents: number;
  runningSessions: number;
  totalTasks: number;
  completedTasks: number;
  recentActivity: ActivityEvent[];
  systemHealth: SystemHealth;
}

const EMPTY_HEALTH: SystemHealth = {
  status: "healthy",
  cpu: 0,
  memory: 0,
  disk: 0,
  updatedAt: new Date().toISOString()
};

async function api<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

export function DashboardShell() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [cronJobs, setCronJobs] = useState<CronJob[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);

  const refresh = useCallback(async () => {
    const [overviewData, agentsData, tasksData, sessionsData, cronData, activityData] = await Promise.all([
      api<OverviewResponse>("/api/overview"),
      api<Agent[]>("/api/agents"),
      api<Task[]>("/api/tasks"),
      api<Session[]>("/api/sessions"),
      api<CronJob[]>("/api/cron-jobs"),
      api<ActivityEvent[]>("/api/activity")
    ]);

    setOverview(overviewData);
    setAgents(agentsData);
    setTasks(tasksData);
    setSessions(sessionsData);
    setCronJobs(cronData);
    setActivity(activityData);
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  useEffect(() => {
    const interval = setInterval(() => {
      refresh().catch(() => undefined);
    }, 15000);
    return () => clearInterval(interval);
  }, [refresh]);

  useEffect(() => {
    const socket = new WebSocket(openClawConfig.wsUrl);
    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data as string) as ActivityEvent;
        setActivity((current) => [payload, ...current].slice(0, 200));
      } catch {
        // Ignore malformed WS messages.
      }
    };
    return () => socket.close();
  }, []);

  const headerStats = useMemo(
    () => ({
      activeAgents: overview?.activeAgents ?? 0,
      runningSessions: overview?.runningSessions ?? 0,
      totalTasks: overview?.totalTasks ?? 0,
      completedTasks: overview?.completedTasks ?? 0
    }),
    [overview]
  );

  async function createAgent(payload: Omit<Agent, "id" | "createdAt" | "updatedAt">) {
    await api<Agent>("/api/agents", { method: "POST", body: JSON.stringify(payload) });
    await refresh();
  }

  async function deleteAgent(id: string) {
    await api<{ ok: boolean }>(`/api/agents?id=${id}`, { method: "DELETE" });
    await refresh();
  }

  async function updateAgentStatus(id: string, status: Agent["status"]) {
    await api<Agent>("/api/agents", { method: "PATCH", body: JSON.stringify({ id, status }) });
    await refresh();
  }

  async function createTask(payload: Omit<Task, "id" | "createdAt" | "updatedAt">) {
    await api<Task>("/api/tasks", { method: "POST", body: JSON.stringify(payload) });
    await refresh();
  }

  async function moveTask(id: string, status: Task["status"]) {
    await api<Task>("/api/tasks", { method: "PATCH", body: JSON.stringify({ id, status }) });
    await refresh();
  }

  async function sessionAction(id: string, action: "kill" | "restart") {
    await api<Session>("/api/sessions", { method: "PATCH", body: JSON.stringify({ id, action }) });
    await refresh();
  }

  async function createCron(payload: Omit<CronJob, "id" | "runHistory">) {
    await api<CronJob>("/api/cron-jobs", { method: "POST", body: JSON.stringify(payload) });
    await refresh();
  }

  async function toggleCron(id: string, enabled: boolean) {
    await api<CronJob>("/api/cron-jobs", { method: "PATCH", body: JSON.stringify({ id, enabled }) });
    await refresh();
  }

  async function runCron(id: string) {
    await api<CronJob>("/api/cron-jobs", { method: "PATCH", body: JSON.stringify({ id, action: "run" }) });
    await refresh();
  }

  if (loading) {
    return <main className="mx-auto max-w-7xl p-6">Loading Mission Control...</main>;
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 p-4 md:p-6">
      <header className="rounded-lg border bg-card p-4 shadow-sm">
        <h1 className="text-2xl font-bold">Mission Control Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          OpenClaw AI agents orchestration and operations center
        </p>
      </header>

      <OverviewCards {...headerStats} />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <OrchestrationPanel agents={agents} sessions={sessions} tasks={tasks} />
        <SystemHealthCard health={overview?.systemHealth ?? EMPTY_HEALTH} />
      </div>

      <AgentManagement
        agents={agents}
        onCreate={createAgent}
        onDelete={deleteAgent}
        onStatusChange={updateAgentStatus}
      />

      <TaskKanban tasks={tasks} agents={agents} onCreate={createTask} onMove={moveTask} />

      <SessionMonitor sessions={sessions} agents={agents} onAction={sessionAction} />

      <CronManager jobs={cronJobs} onCreate={createCron} onToggle={toggleCron} onRun={runCron} />

      <ActivityFeed events={activity} />
    </main>
  );
}
