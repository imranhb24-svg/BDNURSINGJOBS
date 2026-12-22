import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import TextPage from "../components/TextPage";
import { site } from "../site";

const base: Metadata = { title: "প্রাইভেসি পলিসি | Bdnursingjobs" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/privacy", base); }

export default function Page() {
  return (
    <TextPage title="প্রাইভেসি পলিসি" crumb="প্রাইভেসি পলিসি">
      <p>এই পলিসিতে বলা হয়েছে Bdnursingjobs ওয়েবসাইট ব্যবহারের সময় আপনার তথ্য কীভাবে ব্যবহার করা হয়।</p>
      <h2>আমরা কী তথ্য নিই</h2>
      <p>সাইট ঘুরে দেখতে আপনাকে কোনো তথ্য দিতে হয় না। CV বা আবেদন সেবা নিতে আপনি যে নাম, যোগাযোগের তথ্য ও কাগজপত্র আমাদের পাঠান, সেগুলো শুধু ওই কাজের জন্য ব্যবহার করা হয়।</p>
      <h2>কুকি ও বিজ্ঞাপন</h2>
      <p>এই সাইটে Google AdSense-এর মতো তৃতীয় পক্ষের বিজ্ঞাপন দেখানো হতে পারে। এসব বিজ্ঞাপন প্রদানকারী আপনার আগের ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে কুকি ব্যবহার করতে পারে। Google-এর বিজ্ঞাপন সেটিংস থেকে আপনি ব্যক্তিগতকৃত বিজ্ঞাপন বন্ধ করতে পারেন।</p>
      <p>Google-সহ তৃতীয় পক্ষের বিক্রেতারা এই সাইট বা অন্য সাইটে আপনার আগের ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে কুকি ব্যবহার করে। বিজ্ঞাপন কুকির মাধ্যমে Google ও তার সহযোগীরা আপনাকে প্রাসঙ্গিক বিজ্ঞাপন দেখাতে পারে।</p>
      <ul>
        <li><a href="https://adssettings.google.com" rel="noopener noreferrer">Google বিজ্ঞাপন সেটিংস</a> থেকে ব্যক্তিগতকৃত বিজ্ঞাপন বন্ধ করুন।</li>
        <li><a href="https://www.aboutads.info" rel="noopener noreferrer">aboutads.info</a> থেকে অন্য বিক্রেতাদের কুকি বন্ধ করুন।</li>
        <li><a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">Google কীভাবে তথ্য ব্যবহার করে</a> তা দেখুন।</li>
      </ul>
      <h2>তথ্য শেয়ার</h2>
      <p>আপনার ব্যক্তিগত তথ্য আমরা বিক্রি করি না এবং আইনি প্রয়োজন ছাড়া অন্য কাউকে দিই না।</p>
      <h2>বাইরের লিংক</h2>
      <p>সাইটে অন্য ওয়েবসাইটের লিংক থাকতে পারে। ওই সাইটগুলোর প্রাইভেসি নীতির দায়িত্ব আমাদের নয়।</p>
      <h2>পরিবর্তন</h2>
      <p>এই পলিসি সময়ে সময়ে বদলাতে পারে। বদলালে এই পাতায় হালনাগাদ করা হবে।</p>
      <h2>যোগাযোগ</h2>
      <p>প্রশ্ন থাকলে ইমেইল করুন: {site.email}</p>
    </TextPage>
  );
}
