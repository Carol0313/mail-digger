export const STATUSES = ["new", "ready", "exported", "sent", "replied", "skip"] as const;
export type LeadStatus = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "待核对",
  ready: "可发送",
  exported: "已导出",
  sent: "已发送",
  replied: "已回复",
  skip: "跳过",
};

export const INDUSTRIES = [
  "蜡烛与家居香氛",
  "文具与礼盒套装",
  "生活方式与礼品",
  "艺术用品",
  "家居用品",
  "其他",
] as const;

export type Lead = {
  id: string;
  company: string;
  website: string;
  domain: string;
  country: string;
  industry: string;
  contact_name: string;
  email: string;
  email_source: string;
  phone: string;
  instagram: string;
  facebook: string;
  linkedin: string;
  tiktok: string;
  youtube: string;
  pinterest: string;
  x_account: string;
  fit_reason: string;
  notes: string;
  status: LeadStatus;
  greeting_subject: string;
  greeting_body: string;
  created_at: string;
  updated_at: string;
};

export type LeadInput = Omit<Lead, "id" | "created_at" | "updated_at" | "domain"> & {
  domain?: string;
};
