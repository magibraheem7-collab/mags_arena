import { NextResponse } from "next/server";
import { getDayAvailability } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }
  try {
    const slots = await getDayAvailability(date);
    return NextResponse.json({ date, slots });
  } catch (e) {
    console.error("availability error", e);
    return NextResponse.json(
      { error: "Could not load availability" },
      { status: 500 }
    );
  }
}
