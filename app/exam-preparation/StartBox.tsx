// নাম, মোবাইল, শুরু ও শেয়ার — সব পরীক্ষায় একই নকশা
type Form = { name: string; mobile: string; email: string };
export default function StartBox({ form, setForm, onGo, onShare, shared, disabled, busy }: {
  form: Form; setForm: (f: Form) => void; onGo: () => void; onShare?: () => void; shared?: string; disabled?: boolean; busy?: boolean;
}) {
  return (
    <div className="sbx">
      <h3>👤 আপনার তথ্য দিন</h3>
      <label className="sb-f">👤<input aria-label="নাম" placeholder="আপনার নাম লিখুন" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label className="sb-f">📞<input aria-label="মোবাইল নম্বর" placeholder="মোবাইল নম্বর লিখুন" inputMode="tel" autoComplete="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></label>
      <button type="button" className="sb-go" disabled={disabled || busy} onClick={onGo}>▶ {busy ? "প্রস্তুত হচ্ছে..." : "পরীক্ষা শুরু করুন"}</button>
      {onShare && <button type="button" className="sb-share" onClick={onShare}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" /></svg>
        {shared || "লিংক শেয়ার করুন"}
      </button>}
    </div>
  );
}
