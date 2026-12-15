import SiteShell, { AdSlot } from "./SiteShell";
import PageHead, { type HeadKind } from "./PageHead";
import ListBody, { type ListItem } from "./ListBody";

export type Item = ListItem;

export default function ListPage({ title, crumb, intro, items, kind }: { title: string; crumb: string; intro?: string; items: Item[]; kind?: HeadKind }) {
  return (
    <SiteShell>
      <PageHead title={title} crumb={crumb} intro={intro} kind={kind} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel lbp">
          <ListBody items={items} label={title} ad={<AdSlot position="list_inline" />} />
        </div>
      </section>
    </SiteShell>
  );
}
