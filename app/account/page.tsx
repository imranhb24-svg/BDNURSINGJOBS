import SiteShell from "../components/SiteShell";
import Account from "./Account";
import "../exam-preparation/exam.css";

export const metadata = { title: "আমার প্রোফাইল | BDNursingJobs", robots: { index: false } };
export default function Page() {
  return <SiteShell><section className="wrap" style={{ maxWidth: 560, margin: "16px auto" }}><Account /></section></SiteShell>;
}
