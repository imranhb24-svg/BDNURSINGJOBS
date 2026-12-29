import MediaCard from "./MediaCard";
import Link from "next/link";
import FilterList, { type FilterChip } from "./FilterList";
import ShareBar from "./ShareBar";
import NewsImage from "./NewsImage";
import { fmtDate, type Row } from "../lib/supabase";

// নিউজ ও আর্টিকেল পাতার একই কার্ড
export default function CardList({ rows, path, all, chips }: { rows: Row[]; path: "news" | "articles"; all: string; chips: FilterChip[] }) {
  return (
    <FilterList
      all={all}
      className="ncards"
      chips={chips}
      items={rows.map((r) => ({ key: String(r.id), text: `${r.title} ${r.summary || ""}`, node: path === "articles" ? <MediaCard href={`/articles/${r.id}`} img={r.image_url} title={r.title} badges={(r as any).badges} desc={r.summary} btn="বিস্তারিত পড়ুন" /> : (
            <article key={r.id} className="nc">
              <Link href={`/${path}/${r.id}`} className="ncl">
                <NewsImage src={r.image_url} alt={r.title} loading="lazy" fallbackClassName="ncph" />
                <span className="ncb">
                  <span className="nct font-bold">{r.title}</span>
                  {r.summary && <span className="ncs">{r.summary}</span>}
                </span>
              </Link>
              <div className="ncf">
                <span className="nd"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>{fmtDate(r.published_on ?? r.created_at)}</span>
                <ShareBar path={`/${path}/${r.id}`} title={r.title} variant="compact" />
                <Link href={`/${path}/${r.id}`} className="nb">বিস্তারিত পড়ুন →</Link>
              </div>
            </article>
      ) }))}
    />
  );
}
