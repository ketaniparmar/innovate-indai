import { SEO_DEFAULTS } from '../lib/seo-config'; 

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/", 
          "/admin/", 
          "/_next/", 
        ],
      },
    ],
    sitemap: `${SEO_DEFAULTS.url}/sitemap.xml`,
  };
}