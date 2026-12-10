const DEFAULT_WHATSAPP_NUMBER = "919945940956";

export interface WhatsAppEnquiryParams {
  whatsappNumber?: string;
  eventType?: string;
  eventDate?: string;
  location?: string;
  customerName?: string;
  enquiryId?: string;
  customMessage?: string;
}

export function buildWhatsAppUrl(params: WhatsAppEnquiryParams = {}): string {
  const digits = (params.whatsappNumber || DEFAULT_WHATSAPP_NUMBER).replace(
    /\D/g,
    ""
  );
  const phone = digits.length === 10 ? `91${digits}` : digits || DEFAULT_WHATSAPP_NUMBER;

  if (params.customMessage) {
    return `https://wa.me/${phone}?text=${encodeURIComponent(params.customMessage)}`;
  }

  const lines = [
    "Hello Lakshmi Photography,",
    "I would like to enquire about your photography services.",
    "",
    `Event Type: ${params.eventType || "Not specified"}`,
    `Event Date: ${params.eventDate || "To be finalized"}`,
    `Location: ${params.location || "Davangere / Karnataka"}`,
    `My Name: ${params.customerName || ""}`,
  ];

  if (params.enquiryId) {
    lines.push(`Enquiry Ref: ${params.enquiryId}`);
  }

  lines.push("", "Please share your package details.");

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildAdminReplyWhatsAppUrl(params: {
  customerPhone: string;
  customerName: string;
  eventType: string;
  eventDate: string;
  enquiryId: string;
}): string {
  const digits = params.customerPhone.replace(/\D/g, "");
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const text = [
    `Namaste ${params.customerName},`,
    `Thank you for contacting Lakshmi Photography, Davangere regarding your ${params.eventType} on ${params.eventDate} (Ref: ${params.enquiryId}).`,
    "",
    "We would love to discuss your photography requirements and share our tailored package details with you. When would be a convenient time to speak?",
  ].join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
