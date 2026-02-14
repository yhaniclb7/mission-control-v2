import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    message: "Use the standalone WS server on ws://localhost:8790 for real-time activity"
  });
}
