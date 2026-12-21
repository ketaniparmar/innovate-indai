import { SEO_DEFAULTS } from '../lib/seo-config'; 

export default async function sitemap() {
  const routes = [
    "",
    "/terms",
    "/privacy",
    "/refund",
    "/dashboard",
  ].map((route) => ({
    url: `${SEO_DEFAULTS.url}${route}`,
    lastModified: new Date().toISOString().split("T")[0],
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  return [...routes];
}