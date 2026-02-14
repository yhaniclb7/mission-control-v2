import { useState } from "react";
import type { Agent } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface Props {
  agents: Agent[];
  onCreate: (payload: Omit<Agent, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onStatusChange: (id: string, status: Agent["status"]) => Promise<void>;
}

const statusVariant: Record<Agent["status"], "success" | "secondary" | "warning"> = {
  online: "success",
  offline: "secondary",
  busy: "warning"
};

export function AgentManagement({ agents, onCreate, onDelete, onStatusChange }: Props) {
  const [name, setName] = useState("");
  const [model, setModel] = useState("gpt-5");
  const [capabilities, setCapabilities] = useState("");

  async function submit() {
    if (!name.trim()) return;
    await onCreate({
      name,
      model,
      status: "online",
      capabilities: capabilities
        .split(",")
        .map((cap) => cap.trim())
        .filter(Boolean)
    });
    setName("");
    setCapabilities("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agent Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-4">
          <Input placeholder="Agent name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} />
          <Input
            placeholder="Capabilities (comma-separated)"
            value={capabilities}
            onChange={(e) => setCapabilities(e.target.value)}
          />
          <Button onClick={submit}>Create Agent</Button>
        </div>

        <div className="space-y-2">
          {agents.map((agent) => (
            <div key={agent.id} className="grid gap-2 rounded-md border p-3 md:grid-cols-[1.2fr_1fr_1fr_auto_auto] md:items-center">
              <div>
                <p className="font-medium">{agent.name}</p>
                <p className="text-xs text-muted-foreground">{agent.model}</p>
              </div>
              <Badge variant={statusVariant[agent.status]}>{agent.status}</Badge>
              <p className="text-xs text-muted-foreground">{agent.capabilities.join(", ")}</p>
              <Select
                value={agent.status}
                onChange={(e) => onStatusChange(agent.id, e.target.value as Agent["status"])}
                options={[
                  { value: "online", label: "online" },
                  { value: "busy", label: "busy" },
                  { value: "offline", label: "offline" }
                ]}
              />
              <Button variant="destructive" size="sm" onClick={() => onDelete(agent.id)}>Delete</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
