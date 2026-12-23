import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { domainFromWebsite, normalizeWebsite } from "./domain";

const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 8000;

export type LookupResult = {
  website: string;
  domain: string;
  company: string;
  emails: { email: string; source: string }[];
  socials: Record<string, string>;
  pagesChecked: string[];
};

export async function lookupPublicSite(rawWebsite: string): Promise<LookupResult> {
  const website = normalizeWebsite(rawWebsite);
  const start = new URL(website);
  await assertPublicUrl(start);

  const origin = start.origin;
  const candidates = unique([
    start.toString(),
    `${origin}/contact`,
    `${origin}/pages/contact`,
    `${origin}/pages/contact-us`,
    `${origin}/contact-us`,
  ]);

  const emails = new Map<string, string>();
  const socials: Record<string, string> = {};
  const pagesChecked: string[] = [];
  let company = "";

  for (const page of candidates) {
    if (pagesChecked.length >= 4) break;
    try {
      const html = await fetchPublicHtml(page);
      pagesChecked.push(page);
      if (!company) company = titleFromHtml(html);
      for (const email of extractEmails(html)) {
        if (!emails.has(email)) emails.set(email, page);
      }
      Object.assign(socials, extractSocials(html, socials));
      if (emails.size > 0 && pagesChecked.length >= 2) break;
    } catch {
      // A missing contact path is normal. Keep checking the other public pages.
    }
  }

  if (pagesChecked.length === 0) {
    throw new Error("这个网站现在打不开，换一个公开页面再试。");
  }

  return {
    website,
    domain: domainFromWebsite(website),
    company,
    emails: [...emails.entries()].map(([email, source]) => ({ email, source })),
    socials,
    pagesChecked,
  };
}

async function fetchPublicHtml(rawUrl: string): Promise<string> {
  let current = new URL(rawUrl);
  for (let hop = 0; hop < 4; hop += 1) {
    await assertPublicUrl(current);
    const response = await fetch(current, {
      redirect: "manual",
      headers: {
        "user-agent": "DYPacksMailDigger/0.1 (+https://dypacks.com; public contact lookup)",
        accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("redirect without location");
      current = new URL(location, current);
      continue;
    }

    if (!response.ok) throw new Error(`status ${response.status}`);
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      throw new Error("not html");
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_BYTES) throw new Error("page too large");
    return buffer.toString("utf8");
  }
  throw new Error("too many redirects");
}

async function assertPublicUrl(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("只支持公开的 http 或 https 页面。");
  }
  if (url.username || url.password) throw new Error("网址里不能带账号。");
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new Error("只检查网站的普通页面。");
  }
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    throw new Error("只能查找公开网站。");
  }
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((item) => item.address);
  if (addresses.length === 0 || addresses.some(isPrivateAddress)) {
    throw new Error("只能查找公开网站。");
  }
}

function isPrivateAddress(address: string): boolean {
  const ip = address.toLowerCase();
  if (ip === "::1" || ip === "0.0.0.0") return true;
  if (ip.startsWith("127.") || ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("169.254.")) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)) return true;
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80:")) return true;
  return false;
}

function extractEmails(html: string): string[] {
  const found = new Set<string>();
  const mailto = html.matchAll(/mailto:([^"'?\s>]+)/gi);
  for (const match of mailto) addEmail(found, decodeURIComponent(match[1]));
  const plain = html.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi);
  for (const match of plain) addEmail(found, match[0]);
  return [...found];
}

function addEmail(found: Set<string>, raw: string) {
  const email = raw.trim().replace(/^u003e/i, "").toLowerCase();
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) return;
  if (email.endsWith(".png") || email.endsWith(".jpg") || email.endsWith(".webp") || email.endsWith(".gif")) return;
  if (email.includes("example.com") || email.includes("domain.com") || email.includes("sentry") || email.includes("wixpress")) return;
  if (email.startsWith("noreply@") || email.startsWith("no-reply@")) return;
  found.add(email);
}

function extractSocials(html: string, existing: Record<string, string>): Record<string, string> {
  const next = { ...existing };
  const patterns: [string, RegExp][] = [
    ["instagram", /https?:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9._]+)/i],
    ["facebook", /https?:\/\/(?:www\.)?facebook\.com\/([A-Za-z0-9.]+)/i],
    ["linkedin", /https?:\/\/(?:www\.)?linkedin\.com\/(?:company|in)\/([A-Za-z0-9_-]+)/i],
    ["tiktok", /https?:\/\/(?:www\.)?tiktok\.com\/@([A-Za-z0-9._]+)/i],
    ["youtube", /https?:\/\/(?:www\.)?youtube\.com\/(?:@|user\/|channel\/)([A-Za-z0-9._-]+)/i],
    ["pinterest", /https?:\/\/(?:www\.)?pinterest\.com\/([A-Za-z0-9._]+)/i],
    ["x_account", /https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]+)/i],
  ];
  for (const [key, pattern] of patterns) {
    if (next[key]) continue;
    const match = html.match(pattern);
    if (!match) continue;
    const handle = match[1];
    if (["share", "sharer", "intent", "login", "i", "reel", "p", "2008"].includes(handle.toLowerCase())) continue;
    next[key] = match[0].replace(/\/$/, "");
  }
  return next;
}

function titleFromHtml(html: string): string {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (!match) return "";
  return match[1]
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .split(/[|\-–—]/)[0]
    .trim()
    .slice(0, 80);
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}
