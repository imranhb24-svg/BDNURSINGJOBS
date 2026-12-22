// অব্যবহৃত ও অরক্ষিত ছিল, তাই বন্ধ রাখা হলো
export async function POST() {
  return new Response("Gone", { status: 410 });
}
