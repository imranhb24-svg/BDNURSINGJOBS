"use client";
import LegacyAdSlot from "./AdSlot";
import AdZone from "./AdZone";

// ম্যানেজড বিজ্ঞাপন থাকলে সেটি; না থাকলে (এবং AdSense না থাকলে) আগের AdSlot যেমন ছিল তেমনই দেখায়
export default function ManagedAdSlot({ position = "top_banner" }: { position?: string }) {
  return <AdZone position={position} fallback={position === "footer_banner" ? null : <LegacyAdSlot />} />;
}
