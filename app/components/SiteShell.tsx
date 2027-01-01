import Link from "next/link";
import SiteHeader from "./SiteHeader";
import AdSlot from "./ManagedAdSlot";
import Announcement from "./Announcement";
import SocialIcons from "./SocialIcons";
import { GlobalSearch } from "./SearchUI";
import Ico from "./xicons";
import WhatsAppButton from "./WhatsAppButton";
import BottomNav from "./BottomNav";
import InstallPrompt from "./InstallPrompt";
import { css } from "./siteCss";
import { LOGO_WHITE, LOGO_W, LOGO_H } from "./logoData";
import { getSettings } from "../lib/settings";

export { AdSlot };

export default async function SiteShell({ children, ad = true }: { children: React.ReactNode; ad?: boolean }) {
  const st = await getSettings();
  const g = st.general;
  const so = { facebook: st.social.facebook, telegram: st.social.telegram, youtube: st.social.youtube, whatsapp: g.whatsapp };
  const phone = g.phone || (/^\d+$/.test(g.whatsapp) ? `+${g.whatsapp}` : "");
  const arrow = <Ico name="arrow" size={14} />;
  return (
    <div className="site" lang="bn">
      <style>{css}</style>
      <div className={st.announcement.visible === "no" ? "xtop xtop-empty" : "xtop"}>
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
      <footer className="xfoot2">
        <div className="wrap">
          <img src={LOGO_WHITE} width={LOGO_W} height={LOGO_H} alt="BDNursingJobs" className="xf2-logo" />
          <i className="xf2-rule" aria-hidden="true" />
          <p className="xf2-about">{st.footer.about}</p>
          <hr className="xf2-hr" />
          <h3 className="xf2-h">গুরুত্বপূর্ণ লিংক</h3>
          <nav className="xf2-links" aria-label="গুরুত্বপূর্ণ লিংক">
            <Link href="/courses">শিক্ষা</Link><Link href="/news">সংবাদ</Link><Link href="/career-services">ক্যারিয়ার</Link><Link href="/jobs">চাকরি</Link><Link href="/results">ফলাফল</Link><a href="/exam-preparation?tab=read">বিষয়ভিত্তিক MCQ</a><a href="/exam-preparation?tab=exam">মডেল টেস্ট</a>
            <span className="xf2-more" aria-hidden="true">›</span>
          </nav>
          <hr className="xf2-hr" />
          <h3 className="xf2-h">যোগাযোগ</h3>
          <div className="xf2-contact">
            <div className="xf2-ci">
              {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}><Ico name="phone" size={20} /><span>{phone}</span></a>}
              {g.email && <a href={`mailto:${g.email}`}><Ico name="mail" size={20} /><span>{g.email}</span></a>}
              {g.address && <span><Ico name="pin" size={20} /><span>{g.address}</span></span>}
            </div>
            <div className="xf2-soc"><SocialIcons big {...so} /></div>
          </div>
          <hr className="xf2-hr" />
          <nav className="xf2-legal" aria-label="আইনি লিংক">
            <Link href="/privacy">প্রাইভেসি পলিসি</Link><Link href="/about">আমাদের সম্পর্কে</Link><Link href="/terms">ব্যবহারের শর্তাবলি</Link><Link href="/disclaimer">ডিসক্লেইমার</Link><Link href="/cookies">কুকি পলিসি</Link><Link href="/contact">যোগাযোগ</Link>
          </nav>
          <hr className="xf2-hr" />
          <div className="xf2-copy">
            <span>© {new Date().getFullYear()} {st.footer.copyright}</span>
            <span className="xf2-by">Designed by <b>BDNursingJobs</b></span>
          </div>
        </div>
      </footer>
      <WhatsAppButton />
      <BottomNav />
      <InstallPrompt />
    </div>
  );
}
