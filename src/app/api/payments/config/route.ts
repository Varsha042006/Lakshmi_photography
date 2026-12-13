import { NextResponse } from "next/server";
import { getPublicPaymentConfig } from "@/lib/payment/config";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getPublicPaymentConfig());
}
