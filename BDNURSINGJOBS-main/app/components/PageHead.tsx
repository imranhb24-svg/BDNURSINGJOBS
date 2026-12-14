import Link from "next/link";

export default function PageHead({ title, crumb, intro }: { title: string; crumb: string; intro?: string }) {
  return (
    <section className="pagehead">
      <div className="wrap">
        <div className="crumb"><Link href="/">হোম</Link> / {crumb}</div>
        <h1 style={{ margin: 0, fontSize: 38, lineHeight: 1.3 }}>{title}</h1>
        {intro && <p style={{ margin: "10px 0 0", color: "#F3D9E8", fontSize: 18, lineHeight: 1.6, maxWidth: 680 }}>{intro}</p>}
      </div>
    </section>
  );
}
