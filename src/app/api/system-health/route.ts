import { NextResponse } from "next/server";
import { updateSystemHealth, getSystemHealth } from "@/lib/data-service";

export async function GET() {
  return NextResponse.json(await getSystemHealth());
}

export async function PATCH(req: Request) {
  const patch = await req.json();
  return NextResponse.json(await updateSystemHealth(patch));
}
