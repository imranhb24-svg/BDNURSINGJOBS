import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import TextPage from "../components/TextPage";

const base: Metadata = { title: "ডিসক্লেইমার | Bdnursingjobs" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/disclaimer", base); }

export default function Page() {
  return (
    <TextPage title="ডিসক্লেইমার" crumb="ডিসক্লেইমার">
      <p>Bdnursingjobs কোনো সরকারি প্রতিষ্ঠান নয় এবং কোনো নিয়োগকর্তার প্রতিনিধিও নয়।</p>
      <p>নিয়োগ বিজ্ঞপ্তি ও ফলাফল বিভিন্ন সূত্র থেকে সংগ্রহ করে প্রকাশ করা হয়। আবেদন করার আগে অবশ্যই সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তি ও ওয়েবসাইট থেকে তথ্য যাচাই করে নিন।</p>
      <p>তথ্যে ভুল বা পরিবর্তনের কারণে কারও ক্ষতি হলে তার দায় এই সাইট নেবে না।</p>
      <p>নিউজ ও আর্টিকেলের স্বাস্থ্য বিষয়ক তথ্য সাধারণ জ্ঞানের জন্য। এটি চিকিৎসকের পরামর্শের বিকল্প নয়।</p>
    </TextPage>
  );
}
