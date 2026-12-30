import type { Metadata } from "next";
import AdminDashboard from "./AdminDashboard";

export const metadata: Metadata = { title: "অ্যাডমিন ড্যাশবোর্ড | BDNursingJobs", robots: { index: false, follow: false } };

export default function Page() {
  return <AdminDashboard />;
}
