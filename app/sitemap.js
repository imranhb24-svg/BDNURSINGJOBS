import { sbGet } from "./lib/supabase";

const baseUrl = "https://bdnursingjobs.com";

export default async function sitemap() {
  const now = new Date();
  const pages = [
    ["", "daily", 1], ["/jobs", "daily", 0.9], ["/news", "daily", 0.9],
    ["/articles", "weekly", 0.8], ["/results", "weekly", 0.8],
    ["/courses", "weekly", 0.7], ["/exam-preparation", "weekly", 0.8], ["/career-services", "monthly", 0.7], ["/cv-service", "monthly", 0.7],
    ["/about", "monthly", 0.5], ["/contact", "monthly", 0.5],
    ["/privacy", "yearly", 0.3], ["/terms", "yearly", 0.3],
    ["/cookies", "yearly", 0.2], ["/disclaimer", "yearly", 0.2],
  ];
  const [jobs, news, articles, results, courses] = await Promise.all([
    sbGet("jobs", "select=id,updated_at,created_at"),
    sbGet("news", "select=id,updated_at,created_at"),
    sbGet("articles", "select=id,updated_at,created_at"),
    sbGet("results", "select=id,updated_at,created_at"),
    sbGet("courses", "select=id,updated_at,created_at"),
  ]);
  const staticEntries = pages.map(([path, changeFrequency, priority]) => ({
    url: `${baseUrl}${path}`, lastModified: now, changeFrequency, priority,
  }));
  const detailEntries = [
    ...jobs.map((r) => ({ url: `${baseUrl}/jobs/${r.id}`, lastModified: r.updated_at || r.created_at })),
    ...news.map((r) => ({ url: `${baseUrl}/news/${r.id}`, lastModified: r.updated_at || r.created_at })),
    ...courses.map((r) => ({ url: `${baseUrl}/courses/${r.id}`, lastModified: r.updated_at || r.created_at })),
    ...articles.map((r) => ({ url: `${baseUrl}/articles/${r.id}`, lastModified: r.updated_at || r.created_at })),
    ...results.map((r) => ({ url: `${baseUrl}/results/${r.id}`, lastModified: r.updated_at || r.created_at })),
  ].filter((r) => r.url.startsWith(`${baseUrl}/`) && /\/(jobs|news|articles|results|courses)\/\d+$/.test(r.url))
   .map((r) => ({ ...r, changeFrequency: "weekly", priority: 0.7 }));
  return [...staticEntries, ...detailEntries];
}
