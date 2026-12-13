import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import TextPage from "../components/TextPage";
import { site, waLink } from "../site";

const base: Metadata = { title: "যোগাযোগ | Bdnursingjobs" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/contact", base); }

export default function Page() {
  return (
    <TextPage title="যোগাযোগ" crumb="যোগাযোগ">
      <p>যেকোনো প্রশ্ন, মতামত বা সার্ভিস অর্ডারের জন্য আমাদের সঙ্গে যোগাযোগ করুন।</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, margin: "20px 0" }}>
        <a className="btnp" href={waLink("আসসালামু আলাইকুম, আমি যোগাযোগ করতে চাই।")} target="_blank" rel="noopener noreferrer">WhatsApp-এ মেসেজ দিন</a>
        <a className="btno" href={site.messenger} target="_blank" rel="noopener noreferrer">Messenger</a>
      </div>
      <h2>ইমেইল</h2>
      <p>{site.email}</p>
    </TextPage>
  );
}
