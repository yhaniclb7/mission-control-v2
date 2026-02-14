import { NextResponse } from "next/server";
import { createAgent, deleteAgent, getAgents, updateAgent } from "@/lib/data-service";

export async function GET() {
  return NextResponse.json(await getAgents());
}

export async function POST(req: Request) {
  const payload = await req.json();
  return NextResponse.json(await createAgent(payload), { status: 201 });
}

export async function PATCH(req: Request) {
  const { id, ...patch } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const updated = await updateAgent(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const deleted = await deleteAgent(id);
  if (!deleted) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
