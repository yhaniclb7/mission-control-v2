import { NextResponse } from "next/server";
import { getOverview } from "@/lib/data-service";

export async function GET() {
  return NextResponse.json(await getOverview());
}
