"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingWhatsApp({
  whatsappNumber = "919945940956",
}: {
  whatsappNumber?: string;
}) {
  return (
    <a
      href={buildWhatsAppUrl({ whatsappNumber })}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Lakshmi Photography on WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex items-center gap-2.5 bg-[#29251F] text-[#FAF8F2] border border-[#B99A60]/70 px-4 py-3 shadow-md hover:bg-[#B99A60] hover:text-[#29251F] transition-all duration-300 group"
    >
      <MessageCircle className="w-5 h-5 text-[#B99A60] group-hover:text-[#29251F] transition-colors" />
      <span className="hidden sm:inline text-[11px] tracking-[0.18em] uppercase font-medium">
        WhatsApp
      </span>
    </a>
  );
}
