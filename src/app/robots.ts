import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/app", "/pricing", "/terms", "/privacy", "/refund"],
        disallow: ["/api/", "/studio"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
