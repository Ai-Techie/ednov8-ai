import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "2347065800364";
const WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello! I'm interested in the EDNOV8 AI Mentorship Program. I'd like to learn more about enrollment."
);

export function WhatsAppFloatingButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
      data-testid="button-whatsapp-float"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="text-sm font-medium hidden sm:inline">Chat with us</span>
    </a>
  );
}

export function WhatsAppEnrollmentLink({ studentName }: { studentName: string }) {
  const message = encodeURIComponent(
    `Hello! I just submitted an enrollment for ${studentName} in the EDNOV8 AI Mentorship Program. I'd like to confirm the next steps.`
  );
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1FAD53] w-full"
      data-testid="button-whatsapp-confirm"
    >
      <MessageCircle className="w-4 h-4" />
      Confirm via WhatsApp
    </a>
  );
}
