import { NextResponse } from "next/server";
import { getActivity } from "@/lib/data-service";

export async function GET() {
  return NextResponse.json(await getActivity());
}
