import Link from "next/link";

export type HeadKind = "career" | "result" | "jobs" | "exam" | "course" | "news" | "article" | "cv" | "info";

// crumb → ছবির ধরন (নতুন prop না দিলেও সব পেজে মানানসই ছবি আসে)
const BY_CRUMB: Record<string, HeadKind> = {
  "ক্যারিয়ার": "career", "CV সার্ভিস": "cv", "রেজাল্ট": "result", "চাকরি": "jobs",
  "পরীক্ষার প্রস্তুতি": "exam", "অনলাইন কোর্স": "course", "নিউজ": "news", "আর্টিকেল": "article",
};

const W = "#fff";
const P = "#FFC2E2";
function Art({ kind }: { kind: HeadKind }) {
  const common = { viewBox: "0 0 220 170", fill: "none", "aria-hidden": true, focusable: false } as const;
  switch (kind) {
    case "career":
    case "cv":
      return (
        <svg {...common}>
          <rect x="52" y="34" width="104" height="124" rx="10" fill={W} opacity=".95" />
          <rect x="68" y="54" width="36" height="36" rx="8" fill="#B0006D" opacity=".9" />
          <circle cx="86" cy="68" r="7" fill={W} /><path d="M74 86c2-8 10-8 12-8s10 0 12 8z" fill={W} />
          <rect x="112" y="58" width="32" height="6" rx="3" fill={P} /><rect x="112" y="72" width="26" height="6" rx="3" fill={P} />
          <rect x="68" y="104" width="76" height="6" rx="3" fill={P} /><rect x="68" y="118" width="76" height="6" rx="3" fill={P} /><rect x="68" y="132" width="52" height="6" rx="3" fill={P} />
          <path d="M168 40v38a22 22 0 0 1-44 0" stroke={W} strokeWidth="6" strokeLinecap="round" opacity=".9" />
          <circle cx="168" cy="36" r="6" fill={W} /><circle cx="196" cy="104" r="12" stroke={W} strokeWidth="6" />
          <path d="M146 100c20-6 38 0 40 4" stroke={W} strokeWidth="5" strokeLinecap="round" opacity=".7" />
        </svg>
      );
    case "result":
      return (
        <svg {...common}>
          <rect x="40" y="26" width="112" height="132" rx="10" fill={W} opacity=".95" />
          <rect x="56" y="108" width="14" height="32" rx="3" fill="#B0006D" /><rect x="78" y="92" width="14" height="48" rx="3" fill="#D63A97" /><rect x="100" y="74" width="14" height="66" rx="3" fill="#B0006D" />
          <rect x="56" y="48" width="70" height="7" rx="3.5" fill={P} /><rect x="56" y="62" width="48" height="7" rx="3.5" fill={P} />
          <circle cx="146" cy="88" r="36" fill="#fff" fillOpacity=".25" stroke={W} strokeWidth="9" />
          <path d="M172 114l28 30" stroke={W} strokeWidth="12" strokeLinecap="round" />
          <path d="M130 90l10 10 20-24" stroke={W} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "jobs":
      return (
        <svg {...common}>
          <rect x="40" y="64" width="140" height="90" rx="14" fill={W} opacity=".95" />
          <path d="M86 64V50a10 10 0 0 1 10-10h28a10 10 0 0 1 10 10v14" stroke={W} strokeWidth="9" />
          <rect x="40" y="98" width="140" height="10" fill="#B0006D" opacity=".85" />
          <rect x="100" y="92" width="20" height="24" rx="5" fill="#B0006D" />
          <circle cx="178" cy="46" r="22" fill="#B0006D" stroke={W} strokeWidth="6" />
          <path d="M168 46l7 7 12-14" stroke={W} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "exam":
      return (
        <svg {...common}>
          <rect x="30" y="112" width="130" height="30" rx="5" fill={W} opacity=".95" /><rect x="30" y="112" width="12" height="30" rx="3" fill="#B0006D" />
          <rect x="40" y="80" width="116" height="30" rx="5" fill={P} /><rect x="40" y="80" width="12" height="30" rx="3" fill="#B0006D" />
          <rect x="34" y="48" width="122" height="30" rx="5" fill={W} opacity=".95" /><rect x="34" y="48" width="12" height="30" rx="3" fill="#B0006D" />
          <rect x="60" y="58" width="60" height="6" rx="3" fill="#B0006D" opacity=".5" />
          <rect x="172" y="56" width="32" height="48" rx="6" fill={W} opacity=".95" />
          <path d="M180 56l2-26M188 56l0-32M196 56l4-24" stroke={W} strokeWidth="6" strokeLinecap="round" />
          <path d="M66 130l10 10 20-22" stroke="#B0006D" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "course":
      return (
        <svg {...common}>
          <rect x="52" y="62" width="116" height="76" rx="8" fill={W} opacity=".95" />
          <rect x="60" y="70" width="100" height="60" rx="4" fill="#B0006D" opacity=".9" />
          <circle cx="110" cy="100" r="18" fill={W} /><path d="M105 91l16 9-16 9z" fill="#B0006D" />
          <path d="M36 146h148l-10-10H46z" fill={W} opacity=".9" />
          <path d="M110 18l46 18-46 18-46-18z" fill={W} /><path d="M82 46v14c8 8 48 8 56 0V46" stroke={W} strokeWidth="6" />
          <path d="M156 36v22" stroke={P} strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case "news":
    case "article":
      return (
        <svg {...common}>
          <rect x="36" y="32" width="124" height="126" rx="10" fill={W} opacity=".95" />
          <rect x="50" y="46" width="52" height="40" rx="6" fill="#B0006D" opacity=".85" />
          <rect x="112" y="48" width="34" height="7" rx="3.5" fill={P} /><rect x="112" y="62" width="34" height="7" rx="3.5" fill={P} /><rect x="112" y="76" width="24" height="7" rx="3.5" fill={P} />
          <rect x="50" y="98" width="96" height="7" rx="3.5" fill={P} /><rect x="50" y="112" width="96" height="7" rx="3.5" fill={P} /><rect x="50" y="126" width="64" height="7" rx="3.5" fill={P} />
          <rect x="150" y="62" width="48" height="96" rx="10" fill={W} opacity=".85" /><path d="M162 90h24M162 104h24M162 118h16" stroke="#B0006D" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="130" cy="86" r="56" fill={W} opacity=".14" />
          <path d="M130 44v84M88 86h84" stroke={W} strokeWidth="18" strokeLinecap="round" opacity=".9" />
        </svg>
      );
  }
}

export default function PageHead({ title, crumb, intro, kind }: { title: string; crumb: string; intro?: string; kind?: HeadKind }) {
  const k: HeadKind = kind ?? BY_CRUMB[crumb] ?? "info";
  return (
    <section className="pagehead">
      <div className="ph-art" data-kind={k}><Art kind={k} /></div>
      <div className="wrap">
        <div className="ph-txt">
          <nav className="crumb" aria-label="breadcrumb"><Link href="/">হোম</Link> <span aria-hidden="true">›</span> {crumb}</nav>
          <h1>{title}</h1>
          {intro && <p className="ph-intro">{intro}</p>}
          <i className="ph-line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
