import { redirect } from "next/navigation";

// পুরনো ঠিকানা (/mcq, /mcq?id=N) — আগে শেয়ার করা লিংক চালু রাখতে নতুন ঠিকানায় পাঠানো হয়।
export default async function OldMcqRedirect({ searchParams }: { searchParams?: Promise<{ id?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  redirect(sp?.id && /^\d+$/.test(sp.id) ? `/exam-preparation?id=${sp.id}` : "/exam-preparation");
}
