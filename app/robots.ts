import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/w/", "/success/", "/report/", "/my-wishes", "/api/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
