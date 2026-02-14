import { EventEmitter } from "events";
import type { ActivityEvent } from "@/types";

export const eventBus = new EventEmitter();

export function publishEvent(event: ActivityEvent) {
  eventBus.emit("activity", event);
}
