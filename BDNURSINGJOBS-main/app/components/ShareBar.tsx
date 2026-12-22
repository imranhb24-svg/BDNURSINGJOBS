"use client";
import { useEffect, useRef, useState } from "react";

type P = { path: string; title?: string; variant?: "bar" | "compact" | "round" };

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const F = { fill: "currentColor" } as const;

const I = {
  fb: <svg width="17" height="17" viewBox="0 0 24 24" {...F}><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H7.7V13h2.7v8h3.1z" /></svg>,
  wa: <svg width="17" height="17" viewBox="0 0 24 24" {...F}><path d="M12 2.5A9.4 9.4 0 0 0 3.9 16.6L2.5 21.5l5-1.3A9.4 9.4 0 1 0 12 2.5zm5.4 13.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.4.1.1.1.6-.1 1.1z" /></svg>,
  ms: <svg width="17" height="17" viewBox="0 0 24 24" {...F}><path d="M12 2C6.4 2 2 6.2 2 11.5c0 2.9 1.3 5.5 3.4 7.2V22l3.1-1.7c1.1.3 2.2.5 3.5.5 5.6 0 10-4.2 10-9.5S17.6 2 12 2zm1 12.7-2.5-2.6-4.9 2.6 5.4-5.7 2.6 2.6 4.8-2.6-5.4 5.7z" /></svg>,
  x: <svg width="15" height="15" viewBox="0 0 24 24" {...F}><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.3 4.7H5.5l11.2 14.5z" /></svg>,
  tw: <svg width="19" height="19" viewBox="0 0 24 24" {...F}><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" /></svg>,
  li: <svg width="18" height="18" viewBox="0 0 24 24" {...F}><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z" /></svg>,
  link: <svg width="16" height="16" viewBox="0 0 24 24" {...S}><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></svg>,
  share: <svg width="18" height="18" viewBox="0 0 24 24" {...S}><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" /></svg>,
};

export default function ShareBar({ path, title = "", variant = "bar" }: P) {
  const [toast, setToast] = useState("");
  const [open, setOpen] = useState(false);
  const timer = useRef<any>(null);
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const url = () => (/^https?:/.test(path) ? path : `${window.location.origin}${path}`);
  const say = (m: string) => { setToast(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 1900); };
  const stop = (e: React.SyntheticEvent) => { e.preventDefault(); e.stopPropagation(); };
  const pop = (href: string) => window.open(href, "_blank", "noopener,noreferrer,width=640,height=560");

  async function copy(e: React.MouseEvent) {
    stop(e);
    try { await navigator.clipboard.writeText(url()); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = url(); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    say("লিংক কপি হয়েছে!");
  }
  const u = () => encodeURIComponent(url());
  const t = () => encodeURIComponent(title);
  const go = (kind: string) => (e: React.MouseEvent) => {
    stop(e);
    if (kind === "fb") pop(`https://www.facebook.com/sharer/sharer.php?u=${u()}`);
    if (kind === "wa") pop(`https://wa.me/?text=${t()}%20${u()}`);
    if (kind === "x") pop(`https://twitter.com/intent/tweet?url=${u()}&text=${t()}`);
    if (kind === "li") pop(`https://www.linkedin.com/sharing/share-offsite/?url=${u()}`);
    if (kind === "ms") {
      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) window.location.href = `fb-messenger://share/?link=${u()}`;
      else pop(`https://www.facebook.com/dialog/send?link=${u()}&redirect_uri=${u()}&app_id=966242223397117`);
    }
  };
  async function native(e: React.MouseEvent) {
    stop(e);
    if (typeof navigator !== "undefined" && (navigator as any).share && window.matchMedia("(max-width:700px)").matches) {
      try { await (navigator as any).share({ title, url: url() }); return; } catch (err: any) { if (err?.name === "AbortError") return; }
    }
    setOpen((v) => !v);
  }

  const btns = (
    <>
      <button type="button" className="shb fb" onClick={go("fb")} aria-label="Facebook-এ শেয়ার" title="Facebook">{I.fb}</button>
      <button type="button" className="shb wa" onClick={go("wa")} aria-label="WhatsApp-এ শেয়ার" title="WhatsApp">{I.wa}</button>
      <button type="button" className="shb ms" onClick={go("ms")} aria-label="Messenger-এ শেয়ার" title="Messenger">{I.ms}</button>
      <button type="button" className="shb xx" onClick={go("x")} aria-label="X-এ শেয়ার" title="X">{I.x}</button>
      <button type="button" className="shb cp" onClick={copy} aria-label="লিংক কপি" title="লিংক কপি">{I.link}</button>
    </>
  );

  const round = (
    <>
      <button type="button" className="shb fb" onClick={go("fb")} aria-label="Facebook-এ শেয়ার" title="Facebook">{I.fb}</button>
      <button type="button" className="shb tw" onClick={go("x")} aria-label="Twitter/X-এ শেয়ার" title="Twitter / X">{I.tw}</button>
      <button type="button" className="shb li" onClick={go("li")} aria-label="LinkedIn-এ শেয়ার" title="LinkedIn">{I.li}</button>
      <button type="button" className="shb wa" onClick={go("wa")} aria-label="WhatsApp-এ শেয়ার" title="WhatsApp">{I.wa}</button>
    </>
  );

  return (
    <>
      {variant === "round" ? (
        <span className="shround" role="group" aria-label="শেয়ার করুন">{round}</span>
      ) : variant === "bar" ? (
        <span className="shbar" role="group" aria-label="শেয়ার করুন"><span className="shl">শেয়ার</span>{btns}</span>
      ) : (
        <span className="shc" ref={root}>
          <button type="button" className="shb ci" onClick={native} aria-label="শেয়ার করুন" title="শেয়ার" aria-expanded={open}>{I.share}</button>
          {open && <span className="shpop" onClick={(e) => e.stopPropagation()}>{btns}</span>}
        </span>
      )}
      {toast && <div className="cpt" role="status" aria-live="polite">{toast}</div>}
    </>
  );
}
