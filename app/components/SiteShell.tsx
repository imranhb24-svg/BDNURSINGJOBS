import Link from "next/link";
import SiteHeader from "./SiteHeader";
import AdSlot from "./ManagedAdSlot";
import Announcement from "./Announcement";
import SocialIcons from "./SocialIcons";
import { GlobalSearch } from "./SearchUI";
import Ico from "./xicons";
import WhatsAppButton from "./WhatsAppButton";
import { css } from "./siteCss";
import { getSettings } from "../lib/settings";

export { AdSlot };

export default async function SiteShell({ children, ad = true }: { children: React.ReactNode; ad?: boolean }) {
  const st = await getSettings();
  const g = st.general;
  const so = { facebook: st.social.facebook, telegram: st.social.telegram, youtube: st.social.youtube, whatsapp: g.whatsapp };
  const phone = g.phone || (/^\d+$/.test(g.whatsapp) ? `+${g.whatsapp}` : "");
  return (
    <div className="site" lang="bn">
      <style>{css}</style>
      <div className="xtop">
        <div className="wrap xtopin">
          <Announcement visible={st.announcement.visible} text={st.announcement.text} link={st.announcement.link} />
          <span className="xtr">
            <span className="xtl"><Link href="/contact">যোগাযোগ</Link><i /><Link href="/about">আমাদের সম্পর্কে</Link></span>
            <SocialIcons {...so} />
          </span>
        </div>
      </div>
      <SiteHeader />
      <GlobalSearch />
      {ad && (
        <div className="wrap adwrap" style={{ paddingTop: 10, paddingBottom: 10 }}>
          <AdSlot position="top_banner" />
        </div>
      )}
      {children}
      {ad && <div className="wrap adwrap" style={{ paddingTop: 0, paddingBottom: 0 }}><AdSlot position="footer_banner" /></div>}
      <footer className="pf">
        <div className="wrap">
          <Link href="/" className="pf-brand"><img src="/icon.png" width={34} height={34} alt="" />bdnursingjobs.com</Link>
          <nav className="pf-links" aria-label="গুরুত্বপূর্ণ লিংক">
            <Link href="/jobs">চাকরি</Link><Link href="/news">সংবাদ</Link><Link href="/articles">আর্টিকেল</Link><Link href="/results">ফলাফল</Link><Link href="/courses">শিক্ষা</Link><Link href="/exam-preparation">প্রস্তুতি</Link><Link href="/career-services">ক্যারিয়ার</Link><Link href="/cv-service">CV সেবা</Link>
          </nav>
          <div className="pf-sec">
            <p className="pf-label">অনুসরণ করুন</p>
            <SocialIcons big {...so} />
          </div>
          <div className="pf-sec">
            <p className="pf-label">সরাসরি যোগাযোগ করুন</p>
            <div className="pf-btns">
              {g.email && <a href={`mailto:${g.email}`}><Ico name="mail" size={20} />ইমেইল করুন</a>}
              {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}><Ico name="phone" size={20} />কল করুন</a>}
            </div>
          </div>
          <nav className="pf-sec pf-legal" aria-label="আইনি লিংক">
            <Link href="/about">আমাদের সম্পর্কে</Link><Link href="/privacy">প্রাইভেসি পলিসি</Link><Link href="/terms">নীতি ও শর্ত</Link><Link href="/disclaimer">ডিসক্লেইমার</Link><Link href="/cookies">কুকি পলিসি</Link><Link href="/contact">যোগাযোগ</Link>
          </nav>
          <div className="pf-sec pf-copy">
            <p>{st.footer.about}</p>
            {g.address && <p>{g.address}</p>}
            <p>স্বত্ব © {new Date().getFullYear()} {st.footer.copyright}</p>
          </div>
        </div>
      </footer>
      <WhatsAppButton />
    </div>
  );
}
