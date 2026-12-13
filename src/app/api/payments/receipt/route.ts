import { NextRequest, NextResponse } from "next/server";
import { sanitizeString } from "@/utils/validation";
import { getVerifiedReceiptForPayment } from "@/lib/payment/service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const paymentId = sanitizeString(
    request.nextUrl.searchParams.get("paymentId"),
    40
  );
  const enquiryId = sanitizeString(
    request.nextUrl.searchParams.get("enquiryId"),
    40
  );

  if (!paymentId || !enquiryId) {
    return NextResponse.json(
      { error: "paymentId and enquiryId are required." },
      { status: 400 }
    );
  }

  const receipt = await getVerifiedReceiptForPayment({ paymentId, enquiryId });
  if (!receipt) {
    return NextResponse.json(
      {
        error:
          "No verified payment receipt exists for this reference. Receipts are issued only after verified payment completion.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ receipt });
}
