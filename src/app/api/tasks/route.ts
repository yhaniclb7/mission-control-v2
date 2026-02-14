import { NextResponse } from "next/server";
import { createTask, deleteTask, getTasks, updateTask } from "@/lib/data-service";

export async function GET() {
  return NextResponse.json(await getTasks());
}

export async function POST(req: Request) {
  const payload = await req.json();
  return NextResponse.json(await createTask(payload), { status: 201 });
}

export async function PATCH(req: Request) {
  const { id, ...patch } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const updated = await updateTask(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const deleted = await deleteTask(id);
  if (!deleted) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
