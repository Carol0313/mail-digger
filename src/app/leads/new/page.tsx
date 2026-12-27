"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { INDUSTRIES } from "@/lib/types";

type LookupResult = {
  website: string;
  company: string;
  existing: { id: string; company: string } | null;
  emails: { email: string; source: string }[];
  socials: Record<string, string>;
  pagesChecked: string[];
};

export default function NewLeadPage() {
  const router = useRouter();
  const [website, setWebsite] = useState("");
  const [lookup, setLookup] = useState<LookupResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    company: "",
    country: "",
    industry: "蜡烛与家居香氛",
    contact_name: "",
    email: "",
    email_source: "",
    fit_reason: "",
    notes: "",
    instagram: "",
    facebook: "",
    linkedin: "",
    tiktok: "",
    youtube: "",
    pinterest: "",
    x_account: "",
  });

  async function runLookup() {
    setBusy(true);
    setError("");
    const response = await fetch("/api/lookup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ website }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "查找失败");
      return;
    }
    setLookup(data);
    setForm((current) => ({
      ...current,
      company: current.company || data.company || "",
      email: data.emails[0]?.email ?? "",
      email_source: data.emails[0]?.source ?? "",
      instagram: data.socials.instagram ?? "",
      facebook: data.socials.facebook ?? "",
      linkedin: data.socials.linkedin ?? "",
      tiktok: data.socials.tiktok ?? "",
      youtube: data.socials.youtube ?? "",
      pinterest: data.socials.pinterest ?? "",
      x_account: data.socials.x_account ?? "",
    }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, website: lookup?.website || website, status: "new" }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "保存失败");
      return;
    }
    router.push(`/leads/${data.lead.id}`);
  }

  return (
    <main className="card">
      <h2 style={{ marginTop: 0 }}>查找官网</h2>
      <p className="muted sans">只读取品牌公开页面上的邮箱和社媒链接。保存前请自己打开来源核对。</p>
      <div className="actions" style={{ marginBottom: 16 }}>
        <input value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="https://brand.com" />
        <button className="btn" type="button" onClick={runLookup} disabled={busy}>查找公开联系方式</button>
      </div>
      {lookup && (
        <p className="sans muted">
          已查看 {lookup.pagesChecked.length} 个页面。
          {lookup.emails.length ? ` 找到 ${lookup.emails.length} 个邮箱。` : " 没有找到公开邮箱。"}
          {lookup.existing && (
            <> 这家公司已经在线索里：<a href={`/leads/${lookup.existing.id}`}>{lookup.existing.company}</a>。</>
          )}
        </p>
      )}
      <form className="form" onSubmit={save}>
        <div className="row">
          <label>公司名称<input required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
          <label>国家或地区<input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></label>
        </div>
        <div className="row">
          <label>行业
            <select value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })}>
              {INDUSTRIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>联系人称呼<input value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} placeholder="不知道就留空" /></label>
        </div>
        <div className="row">
          <label>公开邮箱<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>邮箱来源页面<input value={form.email_source} onChange={(e) => setForm({ ...form, email_source: e.target.value })} /></label>
        </div>
        <label>官网里看到的情况，会写进英文草稿<textarea value={form.fit_reason} onChange={(e) => setForm({ ...form, fit_reason: e.target.value })} /></label>
        <div className="row">
          <label>Instagram<input value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} /></label>
          <label>Facebook<input value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} /></label>
        </div>
        <div className="row">
          <label>LinkedIn<input value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} /></label>
          <label>TikTok<input value={form.tiktok} onChange={(e) => setForm({ ...form, tiktok: e.target.value })} /></label>
        </div>
        {error && <p className="error sans">{error}</p>}
        <button className="btn" type="submit" disabled={busy || Boolean(lookup?.existing)}>保存线索并生成草稿</button>
      </form>
    </main>
  );
}
