import { describe, expect, it } from "vitest";
import { assistantCopy, buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/assistant";

const fr = assistantCopy("fr");

describe("project assistant WhatsApp message", () => {
  it("follows the agreed template", () => {
    expect(buildWhatsAppMessage(fr, "team", "asap", "Un développeur React senior")).toBe(
      "Bonjour DigitalSquad,\nJe vous contacte depuis votre site.\n\nMon besoin : Renforcer mon équipe\nDémarrage souhaité : Dès que possible\nPrécisions : Un développeur React senior\n\nPouvons-nous en discuter ?",
    );
  });

  it("leaves out the details line when the field is empty", () => {
    expect(buildWhatsAppMessage(fr, "consulting", "soon", "   ")).toBe(
      "Bonjour DigitalSquad,\nJe vous contacte depuis votre site.\n\nMon besoin : Conseil & audit\nDémarrage souhaité : Dans 1 à 3 mois\n\nPouvons-nous en discuter ?",
    );
  });

  it("limits details to 500 characters", () => {
    const message = buildWhatsAppMessage(fr, "other", "planning", "a".repeat(600));
    expect(message).toContain(`Précisions : ${"a".repeat(500)}\n`);
    expect(message).not.toContain("a".repeat(501));
  });

  it("opens the configured number with the message encoded once", () => {
    const message = buildWhatsAppMessage(fr, "product", "asap", "Été & août : 100% prêt ?\nLigne 2 #1");
    const url = buildWhatsAppUrl(message);
    expect(url.startsWith("https://wa.me/212625291897?text=")).toBe(true);
    expect(new URL(url).searchParams.get("text")).toBe(message);
  });
});
