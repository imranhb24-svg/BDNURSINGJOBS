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
    setIos(apple);
    const open = () => {
      try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, "1"); } catch {}
      setShow(true);
    };
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    if (apple) open();
    // Android-এ সরাসরি যোগ করা গেলেই কেবল পপআপ দেখায়
    const onPrompt = () => { const p = (window as any).__bnjInstall; if (p) { setEv(p); open(); } };
    onPrompt();
    const onDone = () => setShow(false);
    window.addEventListener("bnj-install", onPrompt);
    window.addEventListener("appinstalled", onDone);
    return () => { window.removeEventListener("bnj-install", onPrompt); window.removeEventListener("appinstalled", onDone); };
  }, []);

  // ৫ সেকেন্ড পর নিজে চলে যায়; নির্দেশনা পড়ার সময় থাকে
  useEffect(() => {
    if (!show || help) return;
    const t = setTimeout(() => setShow(false), 5000);
    return () => clearTimeout(t);
  }, [show, help]);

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
    <div role="dialog" aria-label="হোম স্ক্রিনে যোগ করুন" style={{ position: "fixed", left: 12, right: 12, bottom: "calc(86px + env(safe-area-inset-bottom, 0px))", zIndex: 1000, maxWidth: 400, margin: "0 auto", overflow: "hidden", borderRadius: 14, background: "#fff", color: "#2b0a1c", border: "1px solid #f3cfe2", boxShadow: "0 10px 30px rgba(74,0,41,.18)", animation: "bnjUp .3s ease-out" }}>
      <style>{"@keyframes bnjUp{from{transform:translateY(16px);opacity:0}}@keyframes bnjBar{to{transform:scaleX(0)}}"}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 8px 10px 10px" }}>
        <img src="/icon-192.png" alt="" width={38} height={38} style={{ borderRadius: 9 }} />
        <div style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600 }}>
          {help ? (ios ? "Share বাটনে চেপে “Add to Home Screen” বেছে নিন।" : "ব্রাউজারের ⋮ মেনু থেকে “Add to Home screen” চাপুন।") : "অ্যাপের মতো ব্যবহার করুন"}
        </div>
        {!help && <button onClick={add} style={{ border: 0, borderRadius: 999, padding: "7px 14px", background: "#b0006d", color: "#fff", fontWeight: 700, fontSize: 13 }}>যোগ করুন</button>}
        <button onClick={later} aria-label="বন্ধ করুন" style={{ border: 0, background: "none", color: "#8a6a7b", fontSize: 20, padding: "0 6px" }}>×</button>
      </div>
      {!help && <div aria-hidden="true" style={{ height: 3, background: "#b0006d", transformOrigin: "left", animation: "bnjBar 5s linear forwards" }} />}
    </div>
  );
}
