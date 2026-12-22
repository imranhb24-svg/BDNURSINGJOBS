import PageTabs from "./PageTabs";
import SiteShell, { AdSlot } from "./SiteShell";
import PageHead, { type HeadKind } from "./PageHead";
import ListBody, { type ListItem, type Chip } from "./ListBody";

export type Item = ListItem;

export default function ListPage({ title, crumb, intro, items, kind, chips, heading, emptyTitle, emptyText, active, top }: { title: string; crumb: string; intro?: string; items: Item[]; kind?: HeadKind; chips?: Chip[]; heading?: string; emptyTitle?: string; emptyText?: string; active?: string; top?: React.ReactNode }) {
  return (
    <SiteShell>
      <PageHead title={title} crumb={crumb} intro={intro} kind={kind} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <PageTabs active={active} />
        {top}
        <div className="panel lbp">
          <ListBody items={items} label={title} chips={chips} heading={heading} emptyTitle={emptyTitle} emptyText={emptyText} ad={<AdSlot position="list_inline" />} />
        </div>
      </section>
    </SiteShell>
  );
}
