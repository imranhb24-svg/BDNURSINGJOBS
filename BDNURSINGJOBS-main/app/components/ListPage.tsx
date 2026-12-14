import { Fragment } from "react";
import Link from "next/link";
import SiteShell, { AdSlot } from "./SiteShell";
import PageHead from "./PageHead";
import ShareBar from "./ShareBar";

export type Item = { title: string; date: string; tag?: string; href?: string; share?: string };

export default function ListPage({ title, crumb, intro, items }: { title: string; crumb: string; intro?: string; items: Item[] }) {
  return (
    <SiteShell>
      <PageHead title={title} crumb={crumb} intro={intro} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel">
          {items.length === 0 && <p style={{ margin: 0, textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</p>}
          {items.map((it, i) => (
            <Fragment key={i}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #F1E6ED" }}>
                <Link href={it.href ?? "#"} className="rw" style={{ flex: 1, minWidth: 0, borderBottom: 0 }}>
                  <span>{it.tag && <span className="tg" style={{ marginRight: 10 }}>{it.tag}</span>}<span className="hl font-bold">{it.title}</span></span>
                  <span className="mu">{it.date}</span>
                </Link>
                {it.share && <ShareBar path={it.share} title={it.title} variant="compact" />}
              </div>
              {i === 3 && <div style={{ margin: "16px 0" }}><AdSlot position="list_inline" /></div>}
            </Fragment>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
