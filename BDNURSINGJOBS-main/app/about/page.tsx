import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import TextPage from "../components/TextPage";

const base: Metadata = { title: "আমাদের সম্পর্কে | Bdnursingjobs" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/about", base); }

export default function Page() {
  return (
    <TextPage title="আমাদের সম্পর্কে" crumb="আমাদের সম্পর্কে">
      <p>Bdnursingjobs বাংলাদেশের নার্স ও হেলথকেয়ার পেশাজীবীদের জন্য একটি তথ্যভিত্তিক প্ল্যাটফর্ম।</p>
      <h2>আমরা কী করি</h2>
      <ul>
        <li>সরকারি, বেসরকারি ও এনজিও নার্সিং চাকরির নিয়োগ বিজ্ঞপ্তি প্রকাশ</li>
        <li>চাকরির পরীক্ষার ফলাফল</li>
        <li>নার্সিং ও স্বাস্থ্য বিষয়ক সংবাদ ও আর্টিকেল</li>
        <li>নিয়োগ পরীক্ষার MCQ প্রস্তুতি</li>
        <li>CV তৈরি, কভার লেটার ও আবেদন সেবা</li>
      </ul>
      <h2>আমাদের লক্ষ্য</h2>
      <p>নার্সদের জন্য সঠিক তথ্য সহজে, এক জায়গায় পৌঁছে দেওয়া, যাতে কোনো সুযোগ হাতছাড়া না হয়।</p>
    </TextPage>
  );
}
