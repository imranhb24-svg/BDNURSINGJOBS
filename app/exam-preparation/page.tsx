import type { Metadata } from "next";
import { examMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import ExamClient from "./ExamClient";
import "./exam.css";
import PremiumPopup from "./PremiumPopup";

const base: Metadata = {
  title: "বিষয়ভিত্তিক MCQ | BDNursingJobs",
  description: "নার্সিং MCQ, মেডিকেল ও হেলথ MCQ, সরকারি চাকরির প্রস্তুতি, আগের বছরের প্রশ্ন, মডেল টেস্ট, বিষয়ভিত্তিক কুইজ ও নার্সিং ভর্তি প্রস্তুতি — এক জায়গায়।",
};
export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return examMeta(sp?.id, "/exam-preparation", base);
}

export default function Page() {
  return (
    <SiteShell>
      <PageHead title="বিষয়ভিত্তিক MCQ" crumb="বিষয়ভিত্তিক MCQ" intro="MCQ, কুইজ ও মডেল টেস্টের মাধ্যমে নিয়োগ ও ভর্তি বিষয়ভিত্তিক MCQ নিন।" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <PremiumPopup />
        <ExamClient />
      </section>
    </SiteShell>
  );
}
