// Project assistant: questions, choices and the WhatsApp number all live in
// php-site/lang/assistant.json, shared by the React site and the PHP site.
import config from "../../php-site/lang/assistant.json";
import type { Locale } from "@/lib/i18n";

export type NeedId = keyof (typeof config)["locales"]["en"]["needs"];
export type TimingId = keyof (typeof config)["locales"]["en"]["timings"];
export type AssistantCopy = (typeof config)["locales"]["en"];

export const assistantConfig = {
  whatsappNumber: config.whatsappNumber,
  maxDetails: config.maxDetails,
  needs: config.needs as NeedId[],
  timings: config.timings as TimingId[],
};

export function assistantCopy(locale: Locale): AssistantCopy {
  return config.locales[locale];
}

export function buildWhatsAppMessage(copy: AssistantCopy, need: NeedId, timing: TimingId, details: string): string {
  const extra = details.trim().slice(0, assistantConfig.maxDetails);
  const lines = [
    copy.message.greeting,
    copy.message.intro,
    "",
    copy.message.need + copy.needs[need],
    copy.message.timing + copy.timings[timing],
  ];
  if (extra) lines.push(copy.message.details + extra);
  lines.push("", copy.message.closing);
  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string, number = assistantConfig.whatsappNumber): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
