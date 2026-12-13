import Link from "next/link";
import SiteHeader from "./SiteHeader";
import AdSlot from "./ManagedAdSlot";
import Announcement from "./Announcement";
import SocialIcons from "./SocialIcons";
import { GlobalSearch } from "./SearchUI";
import Ico from "./xicons";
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
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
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
        <div className="wrap" style={{ paddingTop: 10, paddingBottom: 10 }}>
          <AdSlot position="top_banner" />
        </div>
      )}
      {children}
      {ad && <div className="wrap" style={{ paddingTop: 0, paddingBottom: 0 }}><AdSlot position="footer_banner" /></div>}
      <footer className="xfoot">
        <div className="wrap xfgrid">
          <div>
            <img src={LOGO_WHITE} width={LOGO_W} height={LOGO_H} alt="BDNursingJobs" style={{ height: 40, width: "auto", maxWidth: "100%" }} />
            <p style={{ margin: "8px 0 0", color: "#F3D9E8", lineHeight: 1.6, fontSize: 15.5 }}>{st.footer.about}</p>
          </div>
          <div className="fl">
            <div className="fh">গুরুত্বপূর্ণ লিংক</div>
            <Link href="/results">{arrow}রেজাল্ট</Link><Link href="/mcq">{arrow}MCQ পরীক্ষা</Link><Link href="/articles">{arrow}ক্যারিয়ার গাইড</Link><Link href="/contact">{arrow}যোগাযোগ</Link>
          </div>
          <div className="fl xcol">
            <div className="fh">যোগাযোগ</div>
            {phone && <a className="xci" href={`tel:${phone.replace(/[^+\d]/g, "")}`}><Ico name="phone" size={18} /><span>{phone}</span></a>}
            {g.email && <a className="xci" href={`mailto:${g.email}`}><Ico name="mail" size={18} /><span>{g.email}</span></a>}
            {g.address && <span className="xci"><Ico name="pin" size={18} /><span>{g.address}</span></span>}
            <SocialIcons big {...so} />
          </div>
        </div>
        <div className="wrap xfbot">
          <span className="xfl"><span>© {new Date().getFullYear()} {st.footer.copyright}</span><Link href="/privacy">গোপনীয়তা নীতি</Link><Link href="/terms">ব্যবহারের শর্তাবলী</Link><Link href="/about">আমাদের সম্পর্কে</Link><Link href="/disclaimer">ডিসক্লেইমার</Link></span>
          <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>Made with <span style={{ color: "#FF3B6B", display: "inline-flex" }}><Ico name="heart" size={16} fill /></span> for Nurses of Bangladesh</span>
        </div>
      </footer>
    </div>
  );
}
