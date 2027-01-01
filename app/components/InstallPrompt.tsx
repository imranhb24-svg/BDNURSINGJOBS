"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "bnj-install-later";

export default function InstallPrompt() {
  const [ev, setEv] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  const [help, setHelp] = useState(false);
  const [h, setH] = useState(110);
  const home = usePathname() === "/";

  useEffect(() => {
    if (!home) return;
    const nav = navigator as any;
    if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return;
    try { if (Date.now() - Number(localStorage.getItem(KEY) || 0) < 3 * 864e5) return; } catch {}
    const apple = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (!apple && !/android/i.test(navigator.userAgent)) return;
    setIos(apple);
    const open = () => setShow(true);
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    if (apple) open();
    // Android-এ সরাসরি যোগ করা গেলেই কেবল পপআপ দেখায়
    const onPrompt = () => { const p = (window as any).__bnjInstall; if (p) { setEv(p); open(); } };
    onPrompt();
    const onDone = () => setShow(false);
    window.addEventListener("bnj-install", onPrompt);
    window.addEventListener("appinstalled", onDone);
    return () => { window.removeEventListener("bnj-install", onPrompt); window.removeEventListener("appinstalled", onDone); };
  }, [home]);

  if (!show || !home) return null;
  const later = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch {} setShow(false); };
  async function add() {
    if (!ev) { setHelp(true); return; }
    await ev.prompt();
    const r = await ev.userChoice;
    (window as any).__bnjInstall = null;
    if (r?.outcome === "accepted") setShow(false); else later();
  }

  const btn = { minHeight: 34, borderRadius: 999, padding: "5px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer" } as const;
  return (
    <div ref={(el) => { if (el && el.offsetHeight !== h) setH(el.offsetHeight); }} role="dialog" aria-label="হোম স্ক্রিনে যোগ করুন" className="bnj-inst" style={{ position: "fixed", left: 10, right: 10, zIndex: 50, maxWidth: 400, margin: "0 auto", padding: "10px 12px", borderRadius: 16, background: "#fff", color: "#2b0a1c", border: "1px solid #f3cfe2", boxShadow: "0 8px 26px rgba(74,0,41,.18)", animation: "bnjUp .3s ease-out" }}>
      {/* পপআপ খোলা থাকলে WhatsApp বাটন তার উপরে উঠে যায় */}
      <style>{`@keyframes bnjUp{from{transform:translateY(16px);opacity:0}}
.bnj-inst{bottom:calc(70px + env(safe-area-inset-bottom,0px))}
a.xwa.xwa{bottom:calc(${h + 80}px + env(safe-area-inset-bottom,0px))}
@media (min-width:861px){.bnj-inst{bottom:12px}a.xwa.xwa{bottom:${h + 22}px}}`}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <img src="/icon-192.png" alt="BDNursingJobs লোগো" width={44} height={44} style={{ borderRadius: 11 }} />
        <div style={{ flex: 1, minWidth: 0, lineHeight: 1.35 }}>
          <b style={{ display: "block", fontSize: 15.5, color: "#8a0055" }}>BDNursingJobs</b>
          <span style={{ fontSize: 13 }}>{help ? "Share বাটনে চেপে “Add to Home Screen” বেছে নিন।" : "হোম স্ক্রিনে রাখুন, এক চাপে খুলুন।"}</span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
        <button type="button" onClick={later} style={{ ...btn, border: "1px solid #f0bfe3", background: "#fff", color: "#8a6a7b" }}>পরে</button>
        {!help && <button type="button" onClick={add} style={{ ...btn, border: 0, background: "#b0006d", color: "#fff" }}>যোগ করুন</button>}
      </div>
    </div>
  );
}
