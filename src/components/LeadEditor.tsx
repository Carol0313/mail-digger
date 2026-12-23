"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { safeHttpUrl } from "@/lib/domain";
import { INDUSTRIES, STATUS_LABEL, STATUSES, type Lead } from "@/lib/types";

export function LeadEditor({ lead }: { lead: Lead }) {
  const router = useRouter();
  const [form, setForm] = useState(lead);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  function set<K extends keyof Lead>(key: K, value: Lead[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setError("");
    const response = await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "保存失败");
      return;
    }
    setForm(data.lead);
    setSaved("已保存");
    router.refresh();
  }

  async function regenerate() {
    const response = await fetch("/api/draft", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const draft = await response.json();
    setForm((current) => ({ ...current, greeting_subject: draft.subject, greeting_body: draft.body }));
  }

  async function remove() {
    if (!confirm("删除这条线索？")) return;
    await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    router.push("/leads");
  }

  return (
    <main className="card">
      <h2 style={{ marginTop: 0 }}>{form.company}</h2>
      <p className="sans muted">
        {safeHttpUrl(form.website) && <a href={safeHttpUrl(form.website)} target="_blank" rel="noreferrer">{form.website}</a>}
        {form.website && !safeHttpUrl(form.website) && <span>{form.website}</span>}
        {safeHttpUrl(form.email_source) && <> · 邮箱来源 <a href={safeHttpUrl(form.email_source)} target="_blank" rel="noreferrer">{form.email_source}</a></>}
        {form.email_source && !safeHttpUrl(form.email_source) && <> · 邮箱来源 {form.email_source}</>}
      </p>
      <div className="form">
        <div className="row">
          <label>公司<input value={form.company} onChange={(e) => set("company", e.target.value)} /></label>
          <label>状态
            <select value={form.status} onChange={(e) => set("status", e.target.value as Lead["status"])}>
              {STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}
            </select>
          </label>
        </div>
        <div className="row">
          <label>官网<input value={form.website} onChange={(e) => set("website", e.target.value)} /></label>
          <label>国家<input value={form.country} onChange={(e) => set("country", e.target.value)} /></label>
        </div>
        <div className="row">
          <label>行业
            <select value={form.industry} onChange={(e) => set("industry", e.target.value)}>
              {INDUSTRIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>联系人<input value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} /></label>
        </div>
        <div className="row">
          <label>邮箱<input value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
          <label>电话<input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
        </div>
        <label>官网里看到的情况，会写进英文草稿<textarea value={form.fit_reason} onChange={(e) => set("fit_reason", e.target.value)} /></label>
        <div className="row">
          <label>Instagram<input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} /></label>
          <label>Facebook<input value={form.facebook} onChange={(e) => set("facebook", e.target.value)} /></label>
        </div>
        <div className="row">
          <label>LinkedIn<input value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} /></label>
          <label>TikTok<input value={form.tiktok} onChange={(e) => set("tiktok", e.target.value)} /></label>
        </div>
        <label>备注<textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} /></label>
        <label>邮件主题<input value={form.greeting_subject} onChange={(e) => set("greeting_subject", e.target.value)} /></label>
        <label>打招呼正文<textarea value={form.greeting_body} onChange={(e) => set("greeting_body", e.target.value)} /></label>
        {error && <p className="error sans">{error}</p>}
        {saved && <p className="sans muted">{saved}</p>}
        <div className="actions">
          <button className="btn" type="button" onClick={save}>保存</button>
          <button className="btn secondary" type="button" onClick={regenerate}>按当前资料重写草稿</button>
          <button
            className="btn secondary"
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(`${form.greeting_subject}\n\n${form.greeting_body}`);
              setSaved("草稿已复制");
            }}
          >复制草稿</button>
          <button className="btn danger" type="button" onClick={remove}>删除</button>
        </div>
      </div>
    </main>
  );
}
