import type { Lead } from "./types";

const INDUSTRY_LINE: Record<string, string> = {
  "蜡烛与家居香氛": "a fitted rigid box for a candle, diffuser, or gift set",
  "文具与礼盒套装": "a rigid keepsake box for a stationery set or writing gift",
  "生活方式与礼品": "a rigid gift box that can hold a small curated set",
  "艺术用品": "a rigid box for a paint set, brush roll, or creative kit",
  "家居用品": "a rigid box for a homeware piece or a gift set",
  其他: "a custom rigid box for a product or gift set",
};

export function buildGreeting(lead: Pick<Lead, "company" | "contact_name" | "industry" | "fit_reason" | "website">) {
  const name = lead.contact_name.trim() || "there";
  const company = lead.company.trim() || "your brand";
  const offer = INDUSTRY_LINE[lead.industry] || INDUSTRY_LINE["其他"];
  const fit = lead.fit_reason.trim();

  const subject = `Custom rigid boxes for ${company}`;
  const body = [
    `Hi ${name},`,
    "",
    `I am Carol from DY Packs in Shanghai. We make greyboard rigid boxes, magnetic gift boxes, and fitted inserts for small brands.`,
    "",
    fit
      ? `I was looking at ${company}. ${fit} I thought ${offer} could suit a launch, a gift set, or a wholesale pack.`
      : `I was looking at ${company} and thought ${offer} could suit a launch, a gift set, or a wholesale pack.`,
    "",
    "Samples start at 2 or 3 pieces. Production starts at 100. Lamination is included, and we confirm structure, insert fit, and freight before an order.",
    "",
    "If packaging is useful, I can send a few structure options. Studio and quotes are at https://dypacks.com.",
    "",
    "If this is not relevant, just reply and I will not write again.",
    "",
    "Carol Ni",
    "DY Packs",
    "Shanghai Douyue Industrial Co., Ltd",
    "carolni@dypacks.com",
    "https://dypacks.com",
  ].join("\n");

  return { subject, body };
}

export function umailTemplate() {
  return {
    subject: "Custom rigid boxes for {VAR1}",
    body: [
      "Hi {FULLNAME},",
      "",
      "I am Carol from DY Packs in Shanghai. We make greyboard rigid boxes, magnetic gift boxes, and fitted inserts for small brands.",
      "",
      "I was looking at {VAR1} ({VAR2}) and thought a custom rigid box could suit a launch, a gift set, or a wholesale pack.",
      "",
      "Samples start at 2 or 3 pieces. Production starts at 100. Lamination is included, and we confirm structure, insert fit, and freight before an order.",
      "",
      "If packaging is useful, I can send a few structure options. Studio and quotes are at https://dypacks.com.",
      "",
      "If this is not relevant, just reply and I will not write again.",
      "",
      "Carol Ni",
      "DY Packs",
      "Shanghai Douyue Industrial Co., Ltd",
      "carolni@dypacks.com",
      "https://dypacks.com",
    ].join("\n"),
  };
}
