import { useState } from "react";
import type { Agent, Session } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  sessions: Session[];
  agents: Agent[];
  onAction: (id: string, action: "kill" | "restart") => Promise<void>;
}

const variantMap: Record<Session["status"], "success" | "secondary" | "danger" | "default"> = {
  running: "success",
  idle: "secondary",
  failed: "danger",
  completed: "default"
};

export function SessionMonitor({ sessions, agents, onAction }: Props) {
  const [selected, setSelected] = useState<Session | null>(sessions[0] ?? null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Session Monitoring</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          {sessions.map((session) => (
            <button
              key={session.id}
              className="w-full rounded-md border p-3 text-left"
              onClick={() => setSelected(session)}
              type="button"
            >
              <div className="flex items-center justify-between">
                <p className="font-medium">{session.id}</p>
                <Badge variant={variantMap[session.status]}>{session.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Agent: {agents.find((agent) => agent.id === session.agentId)?.name ?? session.agentId}
              </p>
              <p className="text-xs text-muted-foreground">
                Last heartbeat: {new Date(session.lastHeartbeat).toLocaleString()}
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-md border p-3">
          {selected ? (
            <>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-semibold">{selected.id} Logs</h4>
                <div className="flex gap-2">
                  <Button size="sm" variant="destructive" onClick={() => onAction(selected.id, "kill")}>Kill</Button>
                  <Button size="sm" variant="outline" onClick={() => onAction(selected.id, "restart")}>Restart</Button>
                </div>
              </div>
              <div className="max-h-[260px] space-y-2 overflow-y-auto rounded bg-muted/40 p-2 text-xs">
                {selected.logs.map((line, idx) => (
                  <p key={`${selected.id}-${idx}`}>{line}</p>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Select a session to inspect logs.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
