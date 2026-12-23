export type UmailCustomer = {
  username: string;
  company: string;
};

export type UmailService = {
  status: string;
  beginningDate: string;
  expirationDate: string;
  qtyAvailable: string;
  qtyBuyTotal: string;
  serviceType: string;
  sendType: string;
};

function decodeXml(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

export function xmlTag(xml: string, name: string): string {
  const match = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "i"));
  if (!match) return "";
  return decodeXml(match[1].replace(/<[^>]+>/g, ""));
}

export function parseCustomerInfo(xml: string): UmailCustomer | null {
  if (!/<customer[\s>]/i.test(xml)) return null;
  const username = xmlTag(xml, "username");
  if (!username) return null;
  return {
    username,
    company: xmlTag(xml, "company"),
  };
}

export function parseServiceInfo(xml: string): UmailService | null {
  if (!/<service[\s>]/i.test(xml)) return null;
  const qtyAvailable = xmlTag(xml, "qty_available");
  const status = xmlTag(xml, "service_status");
  if (!qtyAvailable && !status) return null;
  return {
    status,
    beginningDate: xmlTag(xml, "beginning_date"),
    expirationDate: xmlTag(xml, "expiration_date"),
    qtyAvailable,
    qtyBuyTotal: xmlTag(xml, "qty_buytotal"),
    serviceType: xmlTag(xml, "service_type"),
    sendType: xmlTag(xml, "send_type"),
  };
}

export function formatQty(value: string): string {
  if (!/^\d+$/.test(value)) return value || "—";
  return Number(value).toLocaleString("zh-CN");
}

export function serviceStatusLabel(status: string): string {
  if (status === "enabled") return "可以群发";
  if (status === "disabled") return "已停用";
  return status || "—";
}
