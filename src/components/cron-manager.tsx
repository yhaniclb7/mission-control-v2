import { useState } from "react";
import type { CronJob } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Props {
  jobs: CronJob[];
  onCreate: (payload: Omit<CronJob, "id" | "runHistory">) => Promise<void>;
  onToggle: (id: string, enabled: boolean) => Promise<void>;
  onRun: (id: string) => Promise<void>;
}

export function CronManager({ jobs, onCreate, onToggle, onRun }: Props) {
  const [name, setName] = useState("");
  const [schedule, setSchedule] = useState("*/30 * * * *");
  const [command, setCommand] = useState("openclaw jobs run");

  async function submit() {
    if (!name.trim()) return;
    await onCreate({
      name,
      schedule,
      enabled: true,
      command,
      nextRun: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      lastRun: undefined
    });
    setName("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cron Job Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-4">
          <Input placeholder="Job name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Cron schedule" value={schedule} onChange={(e) => setSchedule(e.target.value)} />
          <Input placeholder="Command" value={command} onChange={(e) => setCommand(e.target.value)} />
          <Button onClick={submit}>Create Job</Button>
        </div>

        <div className="space-y-2">
          {jobs.map((job) => (
            <div key={job.id} className="rounded-md border p-3">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <p className="font-medium">{job.name}</p>
                  <p className="text-xs text-muted-foreground">{job.schedule} • {job.command}</p>
                </div>
                <Badge variant={job.enabled ? "success" : "secondary"}>{job.enabled ? "enabled" : "disabled"}</Badge>
              </div>
              <div className="mb-2 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => onToggle(job.id, !job.enabled)}>
                  {job.enabled ? "Disable" : "Enable"}
                </Button>
                <Button size="sm" onClick={() => onRun(job.id)}>Run Now</Button>
              </div>
              <div className="text-xs text-muted-foreground">
                <p>Last run: {job.lastRun ? new Date(job.lastRun).toLocaleString() : "Never"}</p>
                <p>History: {job.runHistory.length} entries</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
