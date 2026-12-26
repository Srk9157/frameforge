
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
     disallow: ["/api/"], 
    },
    sitemap: "https://frameforge.amplify.app/sitemap.xml",
    host: "https://frameforge.amplify.app",
  };
}
