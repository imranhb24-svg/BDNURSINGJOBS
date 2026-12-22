import PageTabs from "./PageTabs";
import SiteShell from "./SiteShell";
import PageHead from "./PageHead";

export default function TextPage({ title, crumb, children }: { title: string; crumb: string; children: React.ReactNode }) {
  return (
    <SiteShell>
      <PageHead title={title} crumb={crumb} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <PageTabs />
        <div className="panel prose" style={{ padding: 32 }}>{children}</div>
      </section>
    </SiteShell>
  );
}
