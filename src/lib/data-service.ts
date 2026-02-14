import { id, nowIso } from "@/lib/utils";
import { publishEvent } from "@/lib/ws-events";
import { readJsonFile, writeJsonFile } from "@/lib/store";
import type {
  ActivityEvent,
  Agent,
  CronJob,
  Session,
  SystemHealth,
  Task
} from "@/types";

const FILES = {
  agents: "agents.json",
  tasks: "tasks.json",
  sessions: "sessions.json",
  cron: "cron-jobs.json",
  activity: "activity.json",
  health: "system-health.json"
} as const;

async function pushActivity(
  type: ActivityEvent["type"],
  message: string,
  meta?: Record<string, string>
) {
  const events = await readJsonFile<ActivityEvent[]>(FILES.activity, []);
  const event: ActivityEvent = {
    id: id("evt"),
    type,
    message,
    timestamp: nowIso(),
    meta
  };
  const next = [event, ...events].slice(0, 200);
  await writeJsonFile(FILES.activity, next);
  publishEvent(event);
  try {
    await fetch("http://localhost:8790/broadcast", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event)
    });
  } catch {
    // No-op if WS server is not running.
  }
}

export async function getAgents() {
  return readJsonFile<Agent[]>(FILES.agents, []);
}

export async function createAgent(payload: Omit<Agent, "id" | "createdAt" | "updatedAt">) {
  const agents = await getAgents();
  const agent: Agent = {
    ...payload,
    id: id("agent"),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
  await writeJsonFile(FILES.agents, [agent, ...agents]);
  await pushActivity("agent", `Agent created: ${agent.name}`, { agentId: agent.id });
  return agent;
}

export async function updateAgent(agentId: string, patch: Partial<Agent>) {
  const agents = await getAgents();
  const next = agents.map((agent) =>
    agent.id === agentId ? { ...agent, ...patch, updatedAt: nowIso() } : agent
  );
  await writeJsonFile(FILES.agents, next);
  const updated = next.find((agent) => agent.id === agentId) ?? null;
  if (updated) {
    await pushActivity("agent", `Agent updated: ${updated.name}`, { agentId });
  }
  return updated;
}

export async function deleteAgent(agentId: string) {
  const agents = await getAgents();
  const toDelete = agents.find((agent) => agent.id === agentId);
  const next = agents.filter((agent) => agent.id !== agentId);
  await writeJsonFile(FILES.agents, next);
  if (toDelete) {
    await pushActivity("agent", `Agent deleted: ${toDelete.name}`, { agentId });
  }
  return Boolean(toDelete);
}

export async function getTasks() {
  return readJsonFile<Task[]>(FILES.tasks, []);
}

export async function createTask(payload: Omit<Task, "id" | "createdAt" | "updatedAt">) {
  const tasks = await getTasks();
  const task: Task = {
    ...payload,
    id: id("task"),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
  await writeJsonFile(FILES.tasks, [task, ...tasks]);
  await pushActivity("task", `Task created: ${task.title}`, { taskId: task.id });
  return task;
}

export async function updateTask(taskId: string, patch: Partial<Task>) {
  const tasks = await getTasks();
  const next = tasks.map((task) =>
    task.id === taskId ? { ...task, ...patch, updatedAt: nowIso() } : task
  );
  await writeJsonFile(FILES.tasks, next);
  const updated = next.find((task) => task.id === taskId) ?? null;
  if (updated) {
    await pushActivity("task", `Task updated: ${updated.title}`, { taskId });
    if (patch.status === "done") {
      await pushActivity("task", `Task completed: ${updated.title}`, { taskId });
    }
  }
  return updated;
}

export async function deleteTask(taskId: string) {
  const tasks = await getTasks();
  const toDelete = tasks.find((task) => task.id === taskId);
  const next = tasks.filter((task) => task.id !== taskId);
  await writeJsonFile(FILES.tasks, next);
  if (toDelete) {
    await pushActivity("task", `Task deleted: ${toDelete.title}`, { taskId });
  }
  return Boolean(toDelete);
}

export async function getSessions() {
  return readJsonFile<Session[]>(FILES.sessions, []);
}

export async function updateSession(sessionId: string, patch: Partial<Session>) {
  const sessions = await getSessions();
  const next = sessions.map((session) =>
    session.id === sessionId ? { ...session, ...patch, lastHeartbeat: nowIso() } : session
  );
  await writeJsonFile(FILES.sessions, next);
  const updated = next.find((session) => session.id === sessionId) ?? null;
  if (updated) {
    await pushActivity("session", `Session updated: ${sessionId}`, { sessionId });
  }
  return updated;
}

export async function createSession(payload: Omit<Session, "id" | "lastHeartbeat">) {
  const sessions = await getSessions();
  const session: Session = {
    ...payload,
    id: id("sess"),
    lastHeartbeat: nowIso()
  };
  await writeJsonFile(FILES.sessions, [session, ...sessions]);
  await pushActivity("session", `Session started: ${session.id}`, {
    sessionId: session.id,
    agentId: session.agentId
  });
  return session;
}

export async function addSessionLog(sessionId: string, line: string) {
  const sessions = await getSessions();
  const next = sessions.map((session) =>
    session.id === sessionId
      ? {
          ...session,
          logs: [...session.logs, `[${nowIso()}] ${line}`],
          lastHeartbeat: nowIso()
        }
      : session
  );
  await writeJsonFile(FILES.sessions, next);
}

export async function getCronJobs() {
  return readJsonFile<CronJob[]>(FILES.cron, []);
}

export async function createCronJob(payload: Omit<CronJob, "id" | "runHistory">) {
  const jobs = await getCronJobs();
  const job: CronJob = {
    ...payload,
    id: id("cron"),
    runHistory: []
  };
  await writeJsonFile(FILES.cron, [job, ...jobs]);
  await pushActivity("cron", `Cron job created: ${job.name}`, { cronId: job.id });
  return job;
}

export async function updateCronJob(cronId: string, patch: Partial<CronJob>) {
  const jobs = await getCronJobs();
  const next = jobs.map((job) => (job.id === cronId ? { ...job, ...patch } : job));
  await writeJsonFile(FILES.cron, next);
  const updated = next.find((job) => job.id === cronId) ?? null;
  if (updated) {
    await pushActivity("cron", `Cron job updated: ${updated.name}`, { cronId });
  }
  return updated;
}

export async function runCronJob(cronId: string) {
  const jobs = await getCronJobs();
  const next = jobs.map((job) => {
    if (job.id !== cronId) return job;
    return {
      ...job,
      lastRun: nowIso(),
      runHistory: [
        {
          at: nowIso(),
          status: "success" as const,
          output: `Executed ${job.command}`
        },
        ...job.runHistory
      ].slice(0, 50)
    };
  });
  await writeJsonFile(FILES.cron, next);
  const job = next.find((item) => item.id === cronId) ?? null;
  if (job) {
    await pushActivity("cron", `Cron job ran: ${job.name}`, { cronId });
  }
  return job;
}

export async function getActivity() {
  return readJsonFile<ActivityEvent[]>(FILES.activity, []);
}

export async function getSystemHealth() {
  return readJsonFile<SystemHealth>(FILES.health, {
    status: "healthy",
    cpu: 21,
    memory: 48,
    disk: 36,
    updatedAt: nowIso()
  });
}

export async function updateSystemHealth(patch: Partial<SystemHealth>) {
  const current = await getSystemHealth();
  const next = { ...current, ...patch, updatedAt: nowIso() };
  await writeJsonFile(FILES.health, next);
  await pushActivity("system", `System health updated: ${next.status}`);
  return next;
}

export async function getOverview() {
  const [agents, sessions, tasks, activity, health] = await Promise.all([
    getAgents(),
    getSessions(),
    getTasks(),
    getActivity(),
    getSystemHealth()
  ]);

  return {
    activeAgents: agents.filter((agent) => agent.status !== "offline").length,
    runningSessions: sessions.filter((session) => session.status === "running").length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter((task) => task.status === "done").length,
    recentActivity: activity.slice(0, 10),
    systemHealth: health
  };
}
