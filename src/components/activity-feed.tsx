import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityEvent } from "@/types";

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Activity Feed</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 max-h-[420px] overflow-y-auto">
        {events.length === 0 && <p className="text-sm text-muted-foreground">No activity yet.</p>}
        {events.map((event) => (
          <div key={event.id} className="rounded-md border p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Badge variant="secondary" className="uppercase">{event.type}</Badge>
              <span className="text-xs text-muted-foreground">{new Date(event.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-sm">{event.message}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
