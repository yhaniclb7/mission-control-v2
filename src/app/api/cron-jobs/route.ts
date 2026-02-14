import { NextResponse } from "next/server";
import {
  createCronJob,
  getCronJobs,
  runCronJob,
  updateCronJob
} from "@/lib/data-service";

export async function GET() {
  return NextResponse.json(await getCronJobs());
}

export async function POST(req: Request) {
  const payload = await req.json();
  return NextResponse.json(await createCronJob(payload), { status: 201 });
}

export async function PATCH(req: Request) {
  const { id, action, ...patch } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  if (action === "run") {
    const ran = await runCronJob(id);
    if (!ran) {
      return NextResponse.json({ error: "Cron job not found" }, { status: 404 });
    }
    return NextResponse.json(ran);
  }

  const updated = await updateCronJob(id, patch);
  if (!updated) {
    return NextResponse.json({ error: "Cron job not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}
