
import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import CvServices from "./CvServices";

const base: Metadata = {
  title: "CV ও ক্যারিয়ার সার্ভিস | Bdnursingjobs",
  description:
    "নার্সদের জন্য CV তৈরি, রিভিউ, কভার লেটার ও সরকারি-বেসরকারি চাকরিতে আবেদন সহযোগিতা।",
};
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/cv-service", base); }

const services = [
  {
    t: "CV তৈরি",
    d: "আপনার তথ্য থেকে নার্সিং পেশার উপযোগী পরিপাটি ও প্রফেশনাল CV তৈরি।",
    name: "CV তৈরি",
    cat: "cv_creation" as const,
    f: ["আকর্ষণীয় ডিজাইন", "পেশাদার ফরম্যাট", "আন্তর্জাতিক মান"],
  },
  {
    t: "CV রিভিউ ও উন্নয়ন",
    d: "আপনার বর্তমান CV দেখে ভুল সংশোধন ও আরও প্রফেশনাল করে দেওয়া।",
    name: "CV রিভিউ",
    cat: "cv_review" as const,
    f: ["ভুল সংশোধন", "দক্ষতা বৃদ্ধি", "আকর্ষণীয় উপস্থাপনা"],
  },
  {
    t: "কভার লেটার",
    d: "চাকরির পদ ও প্রতিষ্ঠান অনুযায়ী প্রফেশনাল কভার লেটার তৈরি।",
    name: "কভার লেটার",
    cat: "cover_letter" as const,
    f: ["পেশাদার ভাষা", "সুস্পষ্ট উপস্থাপনা", "আকর্ষণীয় ফরম্যাট"],
  },
  {
    t: "চাকরিতে আবেদন",
    d: "শতভাগ নির্ভুলভাবে সরকারি ও বেসরকারি চাকরিতে আমাদের মাধ্যমে আবেদন করুন।",
    name: "চাকরিতে আবেদন",
    cat: "job_application" as const,
    f: ["অনলাইন আবেদন সহায়তা", "সঠিক নির্দেশনা", "সম্পূর্ণ গাইডলাইন"],
  },
];

const steps = [
  "কোন সার্ভিস লাগবে এখনই জানান WhatsApp-এ",
  "প্রয়োজনীয় তথ্য ও কাগজপত্র পাঠান",
  "ডেমো দেখে মতামত দিন",
  "এবং চূড়ান্ত ফাইল বুঝে নিন",
];

export default function Page() {
  return (
    <SiteShell>
      <PageHead
        title="CV ও ক্যারিয়ার সার্ভিস"
        crumb="CV সার্ভিস"
        intro="ঘরে বসেই প্রফেশনাল সব সার্ভিস নিন আমাদের মাধ্যমে।"
        kind="cv"
        center
      />

      <section
        className="wrap"
        style={{ marginTop: -28, position: "relative" }}
      >
        <CvServices services={services} />
      </section>

      <section className="wrap" style={{ paddingTop: 56 }}>
        <h2 style={{ margin: "0 0 20px", fontSize: 26 }}>
          কীভাবে অর্ডার করবেন
        </h2>

        <div className="panel">
          {steps.map((s, i) => (
            <div key={s} className="step">
              <span className="num">
                {(i + 1).toLocaleString("bn-BD")}
              </span>
              <span style={{ paddingTop: 7, fontSize: 18 }}>
                {s}
              </span>
            </div>
          ))}
        </div>

        <p style={{ color: "#6B5863", lineHeight: 1.5 }}>
          আপনার ব্যক্তিগত তথ্য শুধু কাজের জন্য ব্যবহার করা হবে,
          অন্য কাউকে দেওয়া হবে না।
        </p>
      </section>
    </SiteShell>
  );
}
