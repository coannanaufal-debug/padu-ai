import { NextResponse } from "next/server";
import { DATA_NOTICE } from "@/lib/data";
import { getOpportunities } from "@/lib/db/opportunities";

export const dynamic =
  process.env.STATIC_EXPORT === "1" ? "force-static" : "force-dynamic";

export async function GET() {
  const { opportunities, source } = await getOpportunities();
  return NextResponse.json({ opportunities, source, notice: DATA_NOTICE });
}
