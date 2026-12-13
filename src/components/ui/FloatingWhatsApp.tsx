"use client";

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
      title="Chat on WhatsApp"
      aria-label="Chat with Lakshmi Photography on WhatsApp"
      className="fixed bottom-4 right-4 z-30 flex items-center justify-center w-10 h-10 rounded-full bg-[#29251F] text-[#B99A60] border border-[#B99A60]/70 shadow-md hover:bg-[#B99A60] hover:text-[#29251F] hover:scale-105 transition-all duration-300"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[18px] h-[18px]"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        <path d="M9.5 8.8c.2-.3.5-.3.7-.3h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.4 0 .5-.1l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.2.1.4.3.4.5v.5c0 .3-.1.6-.4.8-.5.4-1.3.7-2.2.5-1.5-.3-3.1-1.3-4.3-2.6-1.3-1.3-2.2-2.8-2.5-4.3-.2-.8.1-1.6.5-2.1z" />
      </svg>
    </a>
  );
}
