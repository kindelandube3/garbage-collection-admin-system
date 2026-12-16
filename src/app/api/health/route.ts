import { NextResponse } from "next/server";
import { getHealthStatus } from "@/services/healthService";

export async function GET() {
  const health = getHealthStatus();
  return NextResponse.json(health, { status: 200 });
}
