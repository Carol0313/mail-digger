import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { sql } from "./db";
import { domainFromWebsite, normalizeWebsite, safeHttpUrl } from "./domain";
import { buildGreeting } from "./draft";
import type { Lead, LeadInput, LeadStatus } from "./types";
import { STATUSES } from "./types";

const seedState = globalThis as unknown as { leadSeed?: Promise<void> };

export async function listLeads(status?: string): Promise<Lead[]> {
  await ensureSeed();
  if (status && STATUSES.includes(status as LeadStatus)) {
    return sql<Lead>("select * from leads where status = $1 order by created_at desc", [status]);
  }
  return sql<Lead>("select * from leads order by created_at desc");
}

export async function getLead(id: string): Promise<Lead | null> {
  await ensureSeed();
  const rows = await sql<Lead>("select * from leads where id = $1", [id]);
  return rows[0] ?? null;
}

export async function createLead(input: Partial<LeadInput>): Promise<Lead> {
  await ensureSeed();
  return insertLead(input);
}

async function insertLead(input: Partial<LeadInput>): Promise<Lead> {
  const lead = normalizeInput(input);
  if (lead.domain) {
    const existing = await sql<Lead>("select * from leads where domain = $1", [lead.domain]);
    if (existing[0]) throw new Error(`已经有 ${existing[0].company} 这条线索。`);
  }
  const id = randomUUID();
  const greeting = lead.greeting_body
    ? { subject: lead.greeting_subject, body: lead.greeting_body }
    : buildGreeting(lead);
  const rows = await sql<Lead>(
    `insert into leads (
      id, company, website, domain, country, industry, contact_name, email, email_source, phone,
      instagram, facebook, linkedin, tiktok, youtube, pinterest, x_account, fit_reason, notes,
      status, greeting_subject, greeting_body
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
      $11,$12,$13,$14,$15,$16,$17,$18,$19,
      $20,$21,$22
    ) returning *`,
    [
      id,
      lead.company,
      lead.website,
      lead.domain,
      lead.country,
      lead.industry,
      lead.contact_name,
      lead.email,
      lead.email_source,
      lead.phone,
      lead.instagram,
      lead.facebook,
      lead.linkedin,
      lead.tiktok,
      lead.youtube,
      lead.pinterest,
      lead.x_account,
      lead.fit_reason,
      lead.notes,
      lead.status,
      greeting.subject,
      greeting.body,
    ],
  );
  return rows[0];
}

export async function updateLead(id: string, input: Partial<LeadInput>): Promise<Lead> {
  const current = await getLead(id);
  if (!current) throw new Error("找不到这条线索。");
  const lead = normalizeInput({ ...current, ...input });
  const rows = await sql<Lead>(
    `update leads set
      company=$2, website=$3, domain=$4, country=$5, industry=$6, contact_name=$7, email=$8,
      email_source=$9, phone=$10, instagram=$11, facebook=$12, linkedin=$13, tiktok=$14,
      youtube=$15, pinterest=$16, x_account=$17, fit_reason=$18, notes=$19, status=$20,
      greeting_subject=$21, greeting_body=$22, updated_at=now()
    where id=$1
    returning *`,
    [
      id,
      lead.company,
      lead.website,
      lead.domain,
      lead.country,
      lead.industry,
      lead.contact_name,
      lead.email,
      lead.email_source,
      lead.phone,
      lead.instagram,
      lead.facebook,
      lead.linkedin,
      lead.tiktok,
      lead.youtube,
      lead.pinterest,
      lead.x_account,
      lead.fit_reason,
      lead.notes,
      lead.status,
      lead.greeting_subject,
      lead.greeting_body,
    ],
  );
  return rows[0];
}

export async function deleteLead(id: string): Promise<void> {
  await sql("delete from leads where id = $1", [id]);
}

export async function markExported(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await sql(
    "update leads set status = 'exported', updated_at = now() where id = any($1::uuid[]) and status in ('new', 'ready')",
    [ids],
  );
}

async function ensureSeed() {
  seedState.leadSeed ??= seedFirstBatch().catch((error: unknown) => {
    seedState.leadSeed = undefined;
    throw error;
  });
  await seedState.leadSeed;
}

async function seedFirstBatch() {
  const count = await sql<{ n: string }>("select count(*)::text as n from leads");
  if (Number(count[0]?.n ?? 0) > 0) return;
  const raw = await readFile("data/first-batch.json", "utf8").catch(() => "");
  if (!raw) return;
  const batch = JSON.parse(raw) as Partial<LeadInput>[];
  for (const item of batch) {
    await insertLead({ ...item, status: item.status ?? "new" });
  }
}

function normalizeInput(input: Partial<LeadInput>): LeadInput & { domain: string } {
  const website = input.website ? safeWebsite(input.website) : "";
  const status = STATUSES.includes(input.status as LeadStatus) ? (input.status as LeadStatus) : "new";
  const company = (input.company ?? "").trim();
  if (!company) throw new Error("请填写公司名称。");
  return {
    company,
    website,
    domain: domainFromWebsite(website),
    country: (input.country ?? "").trim(),
    industry: (input.industry ?? "").trim(),
    contact_name: (input.contact_name ?? "").trim(),
    email: (input.email ?? "").trim().toLowerCase(),
    email_source: safeSource(input.email_source ?? ""),
    phone: (input.phone ?? "").trim(),
    instagram: (input.instagram ?? "").trim(),
    facebook: (input.facebook ?? "").trim(),
    linkedin: (input.linkedin ?? "").trim(),
    tiktok: (input.tiktok ?? "").trim(),
    youtube: (input.youtube ?? "").trim(),
    pinterest: (input.pinterest ?? "").trim(),
    x_account: (input.x_account ?? "").trim(),
    fit_reason: (input.fit_reason ?? "").trim(),
    notes: (input.notes ?? "").trim(),
    status,
    greeting_subject: (input.greeting_subject ?? "").trim(),
    greeting_body: (input.greeting_body ?? "").trim(),
  };
}

function safeWebsite(raw: string): string {
  return normalizeWebsite(raw);
}

function safeSource(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  const safe = safeHttpUrl(value);
  if (!safe) throw new Error("邮箱来源只能是公开的 http 或 https 页面。");
  return safe;
}
