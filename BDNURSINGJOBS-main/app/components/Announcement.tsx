import Ico from "./xicons";
import { sbCount } from "../lib/supabase";
import { safeHref } from "../lib/settings";

// visible: "auto" = চাকরির সংখ্যা দেখাবে, "yes" = অ্যাডমিনের লেখা, "no" = কিছু দেখাবে না
export default async function Announcement({ visible, text, link }: { visible: string; text: string; link: string }) {
  if (visible === "no") return <span />;
  let msg = text.trim();
  if (visible !== "yes" || !msg) {
    const n = await sbCount("jobs");
    msg = n > 0 ? `সর্বশেষ আপডেট: ${n.toLocaleString("bn-BD")}টি চাকরির বিজ্ঞপ্তি প্রকাশিত হয়েছে` : "Bdnursingjobs-এ স্বাগতম";
  }
  const href = visible === "yes" ? safeHref(link) : "";
  const inner = (<><Ico name="mega" size={18} /><span>{msg}</span></>);
  return href ? <a className="xann" href={href}>{inner}</a> : <span className="xann">{inner}</span>;
}
