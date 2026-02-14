import type { Agent, Session, Task } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  agents: Agent[];
  sessions: Session[];
  tasks: Task[];
}

export function OrchestrationPanel({ agents, sessions, tasks }: Props) {
  const onlineAgents = agents.filter((agent) => agent.status !== "offline");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agent Orchestration (Squads)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-muted-foreground">
          Multi-agent squads are formed by pairing online agents with active tasks and open sessions.
        </p>
        <div className="grid gap-2 md:grid-cols-3">
          {onlineAgents.map((agent) => {
            const task = tasks.find((item) => item.assignedAgentId === agent.id && item.status !== "done");
            const session = sessions.find((item) => item.agentId === agent.id && item.status === "running");
            return (
              <div key={agent.id} className="rounded-md border p-3">
                <p className="font-medium">{agent.name}</p>
                <p className="text-xs text-muted-foreground">Role: {agent.capabilities[0] ?? "generalist"}</p>
                <p className="text-xs text-muted-foreground">Task: {task?.title ?? "standby"}</p>
                <p className="text-xs text-muted-foreground">Session: {session?.id ?? "none"}</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
