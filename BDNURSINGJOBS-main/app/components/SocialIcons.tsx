import Ico from "./xicons";

// সব আইকন একই রঙের। লিংক ফাঁকা থাকলে আইকন দেখানো হয় না।
export default function SocialIcons({ big = false, facebook, telegram, youtube, whatsapp }: { big?: boolean; facebook: string; telegram: string; youtube: string; whatsapp: string }) {
  const wa = /^\d{8,15}$/.test(whatsapp) ? `https://wa.me/${whatsapp}?text=${encodeURIComponent("আসসালামু আলাইকুম")}` : "";
  const items = [
    { n: "fb", href: facebook, l: "Facebook" },
    { n: "yt", href: youtube, l: "YouTube" },
    { n: "tg", href: telegram, l: "Telegram" },
    { n: "wa", href: wa, l: "WhatsApp" },
  ].filter((i) => /^https?:\/\//i.test(i.href));
  return (
    <span className="xsoc">
      {items.map((i) => (
        <a key={i.n} href={i.href} target="_blank" rel="noopener noreferrer" aria-label={i.l} className={big ? "xsb big" : "xsb"}>
          <Ico name={i.n} size={big ? 19 : 15} stroke={1.8} />
        </a>
      ))}
    </span>
  );
}
