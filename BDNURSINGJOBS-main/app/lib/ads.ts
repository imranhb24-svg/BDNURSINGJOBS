// বিজ্ঞাপন সিস্টেমের শেয়ার্ড টাইপ ও কনস্ট্যান্ট (সার্ভার ও ক্লায়েন্ট দুই জায়গায় নিরাপদ)
export const AD_POSITIONS = [
  { key: "top_banner", label: "সব পেজের উপরে (হেডারের নিচে)", size: "970×120" },
  { key: "home_middle", label: "হোমপেজের মাঝে", size: "970×120" },
  { key: "list_inline", label: "তালিকার ভেতরে (চাকরি/নিউজ/আর্টিকেল/রেজাল্ট)", size: "728×90" },
  { key: "detail_inline", label: "বিস্তারিত পেজে (চাকরি/নিউজ/আর্টিকেল)", size: "728×90" },
  { key: "footer_banner", label: "ফুটারের ঠিক উপরে", size: "970×120" },
] as const;

export const posLabel = (k: string) => AD_POSITIONS.find((p) => p.key === k)?.label ?? k;

export type AdImage = { id: string; url: string; murl?: string | null; w?: number | null; h?: number | null };
export type ZoneAd = { id: string; link: string; new_tab: boolean; alt: string; secs: number; images: AdImage[] };
export type ZoneData = { ads: ZoneAd[]; adsense: { client: string; slot: string } | null };

export const safeUrl = (u: string) => /^https?:\/\//i.test(u);
