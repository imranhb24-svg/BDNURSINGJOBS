import SiteShell from "../../components/SiteShell";
import Learn from "./Learn";
import "../../exam-preparation/exam.css";
import "../premium.css";

export const metadata = { title: "প্রিমিয়াম অনুশীলন | BDNursingJobs", robots: { index: false } };
export default function Page() {
  return <SiteShell><section className="wrap" style={{ maxWidth: 560, margin: "16px auto 90px" }}><Learn /></section></SiteShell>;
}
