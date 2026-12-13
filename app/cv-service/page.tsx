
import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import { waLink } from "../site";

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
  },
  {
    t: "CV রিভিউ ও উন্নয়ন",
    d: "আপনার বর্তমান CV দেখে ভুল সংশোধন ও আরও প্রফেশনাল করে দেওয়া।",
    name: "CV রিভিউ",
  },
  {
    t: "কভার লেটার",
    d: "চাকরির পদ ও প্রতিষ্ঠান অনুযায়ী প্রফেশনাল কভার লেটার তৈরি।",
    name: "কভার লেটার",
  },
  {
    t: "চাকরিতে আবেদন",
    d: "শতভাগ নির্ভুলভাবে সরকারি ও বেসরকারি চাকরিতে আমাদের মাধ্যমে আবেদন করুন।",
    name: "চাকরিতে আবেদন",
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
      />

      <section
        className="wrap"
        style={{ marginTop: -28, position: "relative" }}
      >
        <div className="cgrid">
          {services.map((s) => (
            <div key={s.t} className="scard">
              <h3>{s.t}</h3>
              <p>{s.d}</p>
              <a
                className="btnp"
                style={{ marginTop: "auto" }}
                href={waLink(
                  `আমি "${s.name}" সার্ভিস অর্ডার করতে চাই।`
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                অর্ডার করুন
              </a>
            </div>
          ))}
        </div>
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

        <p style={{ color: "#6B5863", lineHeight: 1.7 }}>
          আপনার ব্যক্তিগত তথ্য শুধু কাজের জন্য ব্যবহার করা হবে,
          অন্য কাউকে দেওয়া হবে না।
        </p>
      </section>
    </SiteShell>
  );
}
