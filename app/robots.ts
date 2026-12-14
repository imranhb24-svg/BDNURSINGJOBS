import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/search"] },
      { userAgent: "Googlebot", allow: ["/jobs/", "/news/", "/articles/", "/results/", "/courses", "/cv-service"], disallow: ["/admin", "/api/"] },
    ],
    sitemap: "https://bdnursingjobs.com/sitemap.xml",
    host: "https://bdnursingjobs.com",
  };
}
