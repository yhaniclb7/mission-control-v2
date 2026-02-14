import { NextResponse } from "next/server";
import {
  addSessionLog,
  createSession,
  getSessions,
  updateSession
} from "@/lib/data-service";
import type { Session } from "@/types";

export async function GET() {
  return NextResponse.json(await getSessions());
}

export async function POST(req: Request) {
  const payload = await req.json();
  return NextResponse.json(await createSession(payload), { status: 201 });
}

export async function PATCH(req: Request) {
  const { id, action, log, ...patch } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  if (log) {
    await addSessionLog(id, log);
  }

  const statusPatch: Partial<Session> =
    action === "kill"
      ? { status: "failed", endedAt: new Date().toISOString() }
      : action === "restart"
        ? { status: "running", endedAt: undefined }
        : patch;

  const updated = await updateSession(id, statusPatch);
  if (!updated) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}
