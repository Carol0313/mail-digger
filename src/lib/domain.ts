export function normalizeWebsite(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    throw new Error("只支持公开的 http 或 https 页面。");
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const url = new URL(withProtocol);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("只支持公开的 http 或 https 页面。");
  }
  if (url.username || url.password) throw new Error("网址里不能带账号。");
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

export function safeHttpUrl(raw: string): string {
  try {
    return normalizeWebsite(raw);
  } catch {
    return "";
  }
}

export function domainFromWebsite(raw: string): string {
  if (!raw.trim()) return "";
  try {
    const host = new URL(normalizeWebsite(raw)).hostname.toLowerCase();
    return host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function cleanSocial(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return value;
}
