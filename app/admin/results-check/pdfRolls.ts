// অ্যাডমিনের ব্রাউজারে PDF পড়া হয়। লেখা না পেলে (স্ক্যান করা পাতা) OCR চলে।
const PDF = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174";
const OCR = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";

function load(src: string, name: string): Promise<any> {
  const w = window as any;
  if (w[name]) return Promise.resolve(w[name]);
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => ok(w[name]);
    s.onerror = () => { s.remove(); fail(new Error("লাইব্রেরি লোড হয়নি। ইন্টারনেট দেখুন।")); };
    document.head.appendChild(s);
  });
}

// একই সারির টুকরো জোড়া লাগানো, যাতে একটি রোল দুই ভাগ হয়ে না যায়
function lines(items: any[]) {
  const rows = new Map<number, any[]>();
  for (const it of items) {
    if (!it.str?.trim()) continue;
    const y = Math.round(it.transform[5] / 3);
    rows.set(y, [...(rows.get(y) || []), it]);
  }
  return [...rows.values()].map((r) => {
    r.sort((a, b) => a.transform[4] - b.transform[4]);
    return r.reduce((s, it, i) => s + (i && it.transform[4] - (r[i - 1].transform[4] + r[i - 1].width) > 1.5 ? " " : "") + it.str, "");
  }).join("\n");
}

export async function readPdf(file: Blob, onProgress: (m: string) => void) {
  const lib = await load(`${PDF}/pdf.min.js`, "pdfjsLib");
  lib.GlobalWorkerOptions.workerSrc = `${PDF}/pdf.worker.min.js`;
  const task = lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
  let worker: any = null;
  try {
    const pdf = await task.promise;
    const texts: string[] = [], ocrPages: number[] = [], empty: number[] = [];
    let low = 100;
    for (let p = 1; p <= pdf.numPages; p++) {
      onProgress(`পৃষ্ঠা ${p}/${pdf.numPages} পড়া হচ্ছে...`);
      const page = await pdf.getPage(p);
      let text = lines((await page.getTextContent()).items);
      // সংখ্যা খুব কম হলে পাতাটি স্ক্যান করা ধরে OCR (ওপরে শুধু শিরোনাম লেখা থাকতে পারে)
      if ((text.match(/[0-9০-৯]{3,}/g) || []).length < 5) {
        onProgress(`পৃষ্ঠা ${p}/${pdf.numPages}: OCR চলছে (একটু সময় লাগবে)...`);
        worker ||= await (await load(OCR, "Tesseract")).createWorker(["eng", "ben"]);
        const vp = page.getViewport({ scale: 2.5 });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width; canvas.height = vp.height;
        await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
        const { data } = await worker.recognize(canvas);
        text = `${text}\n${data.text}`; ocrPages.push(p); low = Math.min(low, data.confidence);
      }
      if (!/[0-9০-৯]/.test(text)) empty.push(p);
      texts.push(text);
    }
    return { text: texts.join("\n"), pages: pdf.numPages, ocrPages, empty, confidence: Math.round(low) };
  } finally {
    await worker?.terminate();
    task.destroy();
  }
}
