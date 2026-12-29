// হিরো স্লাইডার: শুধু CSS দিয়ে ছবি ও লেখা ৫ সেকেন্ড পরপর বদলায় (কোনো JavaScript লাগে না)
export type Slide = { pill: string; title: string; gold: string; sub: string; img: string; imgM: string };

const delay = (i: number) => ({ animationDelay: `${i * 5 - 0.8}s` });

export function HeroImages({ slides }: { slides: Slide[] }) {
  return (
    <>
      {slides.map((s, i) => (
        <picture key={i}>
          <source media="(max-width: 860px)" srcSet={s.imgM} />
          <img className="xheroimg hs-img" style={delay(i)} src={s.img} width={2048} height={768} alt="" fetchPriority={i ? "low" : "high"} />
        </picture>
      ))}
    </>
  );
}

export function HeroText({ slides }: { slides: Slide[] }) {
  return (
    <div className="hs-text">
      {slides.map((s, i) => {
        const H = i ? "p" : "h1";
        return (
          <div key={i} className="hs-slide" style={delay(i)}>
            <span className="xpill">{s.pill}</span>
            <H className="hs-h">{s.title} <span className="gold">{s.gold}</span></H>
            <p className="xsub">{s.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
