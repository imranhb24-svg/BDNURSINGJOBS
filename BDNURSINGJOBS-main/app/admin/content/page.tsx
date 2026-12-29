import type { Metadata } from "next";
import AdminApp from "../AdminApp";

// আগের কনটেন্ট প্যানেল (চাকরি / রেজাল্ট / নিউজ / আর্টিকেল) — আগে /admin-এ ছিল, এখন এখানে; কোড অপরিবর্তিত।
export const metadata: Metadata = { title: "কনটেন্ট ম্যানেজমেন্ট | Admin", robots: { index: false, follow: false } };

export default function Page() {
  return <AdminApp />;
}
