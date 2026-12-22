import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { cvText, targetRole } = await req.json();

    if (!cvText || cvText.trim().length < 50) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে পর্যাপ্ত তথ্যসহ সিভির লেখা দিন (কমপক্ষে ৫০ অক্ষর)।' },
        { status: 400 }
      );
    }

    const accountId = '0113f75e1c49b95f0f647ab8f45aa370';
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!apiToken) {
      return NextResponse.json(
        { error: 'সার্ভারে Cloudflare API Token কনফিগার করা নেই।' },
        { status: 500 }
      );
    }

    const systemPrompt = `You are an expert HR recruiter and career coach, especially experienced in nursing, healthcare, and corporate job applications in Bangladesh and internationally. 
Analyze the provided CV/Resume and give a clear, constructive, and structured review in Bengali (with technical/professional terms in English where natural).

Structure your response clearly with these sections:
1. **সামগ্রিক স্কোর (Overall Score):** X/10
2. **শক্তিশালী দিকসমূহ (Key Strengths):** (Bullet points)
3. **দুর্বলতা ও ঘাটতি (Weaknesses & Gaps):** (Bullet points)
4. **উন্নতির পরামর্শ (Actionable Improvements):** (Specific changes to make it stronger)
5. **ATS ও ফরম্যাটিং টিপস (ATS & Formatting Tips):** (Brief tips)`;

    const userPrompt = `Target Job Role: ${targetRole || 'General / Nursing & Healthcare'}\n\nCV Content:\n${cvText}`;

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 1200,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.error('Cloudflare AI Error:', data);
      return NextResponse.json(
        { error: 'AI রিভিউ তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      review: data.result.response,
    });
  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json(
      { error: 'সার্ভারে একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।' },
      { status: 500 }
    );
  }
}
