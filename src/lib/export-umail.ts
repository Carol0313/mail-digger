import type { Lead } from "./types";

function clip(value: string, max = 100): string {
  return value.replace(/[;\r\n]+/g, " ").trim().slice(0, max);
}

export function umailImportText(leads: Lead[]): string {
  return leads
    .filter((lead) => lead.email)
    .map((lead) =>
      [
        lead.email,
        clip(lead.contact_name || lead.company),
        "",
        "",
        clip(lead.phone, 40),
        clip(lead.country),
        clip(lead.company),
        clip(lead.website),
        clip(lead.industry),
        clip(lead.country),
        clip(lead.instagram),
      ].join(";"),
    )
    .join("\n");
}

export function reviewCsv(leads: Lead[]): string {
  const header = [
    "email",
    "name",
    "company",
    "website",
    "country",
    "industry",
    "instagram",
    "facebook",
    "linkedin",
    "tiktok",
    "subject",
    "status",
    "email_source",
  ];
  const rows = leads.map((lead) =>
    [
      lead.email,
      lead.contact_name || lead.company,
      lead.company,
      lead.website,
      lead.country,
      lead.industry,
      lead.instagram,
      lead.facebook,
      lead.linkedin,
      lead.tiktok,
      lead.greeting_subject,
      lead.status,
      lead.email_source,
    ].map(csvCell).join(","),
  );
  return `\uFEFF${[header.join(","), ...rows].join("\n")}`;
}

export function csvCell(value: string): string {
  let text = value ?? "";
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}
