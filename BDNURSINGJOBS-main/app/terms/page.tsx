import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import TextPage from "../components/TextPage";

const base: Metadata = { title: "শর্তাবলী | Bdnursingjobs" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/terms", base); }

export default function Page() {
  return (
    <TextPage title="শর্তাবলী" crumb="শর্তাবলী">
      <p>Bdnursingjobs ব্যবহার করলে আপনি নিচের শর্তগুলো মেনে নিচ্ছেন বলে ধরা হবে।</p>
      <h2>সাইট ব্যবহার</h2>
      <p>সাইটের তথ্য শুধু ব্যক্তিগত ও তথ্যমূলক কাজে ব্যবহার করা যাবে। অনুমতি ছাড়া সাইটের লেখা অন্যত্র বাণিজ্যিকভাবে ব্যবহার করা যাবে না।</p>
      <h2>সার্ভিস অর্ডার</h2>
      <p>CV, কভার লেটার বা আবেদন সেবার জন্য আপনাকে সঠিক তথ্য দিতে হবে। ভুল তথ্যের কারণে হওয়া ফলাফলের দায় আমরা নেব না। সেবার মূল্য ও কাজের সময় অর্ডারের সময় জানানো হবে।</p>
      <h2>চাকরির ফলাফলের নিশ্চয়তা</h2>
      <p>আমাদের সেবা নিলে চাকরি পাওয়ার নিশ্চয়তা আমরা দিই না।</p>
      <h2>পরিবর্তন</h2>
      <p>এই শর্তাবলী যেকোনো সময় বদলানো হতে পারে।</p>
    </TextPage>
  );
}
