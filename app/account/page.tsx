import SiteShell from "../components/SiteShell";
import Account from "./Account";
import { sbGet } from "../lib/supabase";

export const dynamic = "force-dynamic";
import "../exam-preparation/exam.css";

export const metadata = { title: "আমার প্রোফাইল | BDNursingJobs", robots: { index: false } };
export default async function Page() {
  const jobs = (await sbGet<{ id: number }>("jobs", "select=id")).length;
  return <SiteShell><section className="wrap" style={{ maxWidth: 560, margin: "16px auto" }}><Account jobs={jobs} /></section></SiteShell>;
}
