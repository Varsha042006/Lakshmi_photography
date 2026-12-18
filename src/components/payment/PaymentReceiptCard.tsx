"use client";

import { CheckCircle2, Printer, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { formatINR } from "@/lib/payment/config";
import type { VerifiedPaymentReceipt } from "@/types/payment";

interface PaymentReceiptCardProps {
  receipt: VerifiedPaymentReceipt;
  onDone: () => void;
}

export function PaymentReceiptCard({
  receipt,
  onDone,
}: PaymentReceiptCardProps) {
  return (
    <div className="bg-white border border-[#B99A60]/55 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE3D6] pb-5">
        <Logo variant="dark" href="" />
        <div className="text-left sm:text-right">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] tracking-[0.2em] uppercase">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {receipt.paymentStatus}
          </span>
          <p className="text-[11px] text-[#817363] mt-1">
            Receipt: <strong>{receipt.receiptNumber}</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Customer Name
          </p>
          <p className="font-medium text-[#29251F]">{receipt.customerName}</p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Enquiry ID
          </p>
          <p className="font-medium text-[#29251F]">{receipt.enquiryId}</p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Event &amp; Date
          </p>
          <p className="font-medium text-[#29251F]">
            {receipt.eventType} &bull; {receipt.eventDate}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Payment Purpose &amp; Method
          </p>
          <p className="font-medium text-[#29251F]">
            {receipt.paymentPurpose} &bull; {receipt.paymentMethod || "Razorpay"}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Gateway Payment ID
          </p>
          <p className="font-mono text-xs text-[#29251F]">
            {receipt.gatewayPaymentId}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Gateway Order ID
          </p>
          <p className="font-mono text-xs text-[#29251F]">
            {receipt.gatewayOrderId}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Issued By
          </p>
          <p className="text-xs text-[#29251F]">
            {receipt.issuedBy} &bull; {receipt.location}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#817363]">
            Verified Amount Paid
          </p>
          <p className="font-playfair text-xl text-[#29251F]">
            {formatINR(receipt.amount)} ({receipt.currency})
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-[#EAE3D6] gap-4 flex-wrap">
        <p className="inline-flex items-center gap-2 text-xs text-[#817363]">
          <ShieldCheck className="w-4 h-4 text-[#B99A60]" />
          Server-verified on{" "}
          {new Date(receipt.verifiedAt).toLocaleString("en-IN")}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#B99A60]/70 text-[#29251F] text-[11px] tracking-[0.2em] uppercase hover:bg-[#FAF8F2] transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-[#B99A60]" />
            Print Receipt
          </button>
          <button
            type="button"
            onClick={onDone}
            className="px-6 py-3 bg-[#29251F] text-[#FAF8F2] text-[11px] tracking-[0.2em] uppercase hover:bg-[#B99A60] hover:text-[#29251F] transition-colors"
          >
            Back to Enquiry
          </button>
        </div>
      </div>
    </div>
  );
}
