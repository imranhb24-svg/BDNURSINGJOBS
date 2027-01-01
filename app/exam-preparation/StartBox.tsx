import { useEffect, useState, type ReactNode } from "react";
// নাম, মোবাইল, শুরু ও শেয়ার — সব পরীক্ষায় একই নকশা
type Form = { name: string; mobile: string; email: string };
// লগইন করা সদস্যের নাম ও মোবাইল অ্যাকাউন্ট থেকেই বসে, ঘর দেখানো হয় না
export function useMemberForm(form: Form, setForm: (f: Form) => void) {
  const [member, setMember] = useState<{ name: string; mobile: string } | null>(null);
  useEffect(() => {
    fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"action":"me"}' })
      .then((r) => r.json()).then((d) => d.id && setMember({ name: d.name, mobile: d.mobile })).catch(() => {});
  }, []);
  useEffect(() => {
    if (member && (form.name !== member.name || form.mobile !== member.mobile)) setForm({ ...form, ...member });
  }, [member, form, setForm]);
  return !!member;
}
export default function StartBox({ form, setForm, onGo, onShare, shared, disabled, busy, summary, below }: {
  form: Form; setForm: (f: Form) => void; onGo: () => void; onShare?: () => void; shared?: string; disabled?: boolean; busy?: boolean; summary?: ReactNode; below?: ReactNode;
}) {
  const member = useMemberForm(form, setForm);
  return (
    <div className="sbx">
      {!member && <>
      <h3>👤 আপনার তথ্য দিন</h3>
      <label className="sb-f">👤<input aria-label="নাম" placeholder="আপনার নাম লিখুন" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label className="sb-f">📞<input aria-label="মোবাইল নম্বর" placeholder="মোবাইল নম্বর লিখুন" inputMode="tel" autoComplete="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></label>
      </>}
      {summary}
      <button type="button" className="sb-go" disabled={disabled || busy} onClick={onGo}>▶ {busy ? "প্রস্তুত হচ্ছে..." : "পরীক্ষা শুরু করুন"}</button>
      {below}
      {onShare && <button type="button" className="sb-share" onClick={onShare}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" /></svg>
        {shared || "লিংক শেয়ার করুন"}
      </button>}
    </div>
  );
}
