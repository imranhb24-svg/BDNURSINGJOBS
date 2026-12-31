"use client";
import { useEffect, useState } from "react";

const KEY = "bnj-install-later";

export default function InstallPrompt() {
  const [ev, setEv] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const nav = navigator as any;
    if (window.matchMedia("(display-mode: standalone)").matches || nav.standalone) return;
    try { if (Date.now() - Number(localStorage.getItem(KEY) || 0) < 3 * 864e5) return; } catch {}
    const apple = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (!apple && !/android/i.test(navigator.userAgent)) return;
    setIos(apple); setShow(true);
    const onPrompt = () => setEv((window as any).__bnjInstall || null);
    onPrompt();
    const onDone = () => setShow(false);
    window.addEventListener("bnj-install", onPrompt);
    window.addEventListener("appinstalled", onDone);
    return () => { window.removeEventListener("bnj-install", onPrompt); window.removeEventListener("appinstalled", onDone); };
  }, []);

  if (!show) return null;
  const later = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch {} setShow(false); };
  async function add() {
    if (!ev) { setHelp(true); return; }
    ev.prompt();
    const r = await ev.userChoice;
    (window as any).__bnjInstall = null;
    if (r?.outcome === "accepted") setShow(false); else later();
  }

  return (
    <div role="dialog" aria-label="হোম স্ক্রিনে যোগ করুন" style={{ position: "fixed", left: 12, right: 12, bottom: "calc(86px + env(safe-area-inset-bottom, 0px))", zIndex: 1000, maxWidth: 440, margin: "0 auto", display: "flex", alignItems: "center", gap: 10, padding: 12, borderRadius: 16, background: "#4a0029", color: "#fff", boxShadow: "0 8px 24px rgba(0,0,0,.3)" }}>
      <img src="/icon-192.png" alt="" width={44} height={44} style={{ borderRadius: 10, background: "#fff" }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <b>BDNursingJobs</b>
        <div style={{ fontSize: 13, opacity: 0.85 }}>{help ? ios ? "Share বাটনে চেপে “Add to Home Screen” বেছে নিন।" : "ব্রাউজারের ⋮ মেনু থেকে “Add to Home screen” চাপুন।" : "হোম স্ক্রিনে রাখুন, এক চাপে খুলুন।"}</div>
      </div>
      {!help && <button onClick={add} style={{ border: 0, borderRadius: 10, padding: "9px 14px", background: "#fff", color: "#a8006a", fontWeight: 700 }}>যোগ করুন</button>}
      <button onClick={later} style={{ border: 0, background: "none", color: "#fff", opacity: 0.8 }}>পরে</button>
    </div>
  );
}
