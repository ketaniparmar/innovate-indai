/**
 * SEO CONFIGURATION (v1.0)
 * Core metadata for Innovate India / hospitalprojectconsultancy.com
 */

export const SEO_DEFAULTS = {
  title: "Hospital Project Consultancy & NABH 6.0 Feasibility | Innovate India",
  description: "Advanced Hospital Project Consultancy in India. AI-driven feasibility reports, NABH 6.0 compliant financial models, and medical equipment planning by Ketan Parmar.",
  url: "https://hospitalprojectconsultancy.com",
  siteName: "Innovate India",
  locale: "en_IN",
  type: "website",
  keywords: [
    "Hospital Project Consultant India",
    "Hospital Feasibility Report",
    "NABH 6.0 Consultancy",
    "Medical Equipment Distribution South Gujarat",
    "Hospital ROI Calculator",
    "Hospital Financial Modeling",
    "Ketan Parmar Hospital Consultant"
  ],
  twitterHandle: "@innovate_india", // Update with your actual handle
};

export function constructMetadata({ title, description, image, noIndex = false }) {
  return {
    title: title || SEO_DEFAULTS.title,
    description: description || SEO_DEFAULTS.description,
    keywords: SEO_DEFAULTS.keywords,
    openGraph: {
      title: title || SEO_DEFAULTS.title,
      description: description || SEO_DEFAULTS.description,
      url: SEO_DEFAULTS.url,
      siteName: SEO_DEFAULTS.siteName,
      images: [{ url: image || "/og-image.jpg" }], // Create a 1200x630 image in /public
      locale: SEO_DEFAULTS.locale,
      type: SEO_DEFAULTS.type,
    },
    twitter: {
      card: "summary_large_image",
      title: title || SEO_DEFAULTS.title,
      description: description || SEO_DEFAULTS.description,
      images: [image || "/og-image.jpg"],
      creator: SEO_DEFAULTS.twitterHandle,
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
    },
    metadataBase: new URL(SEO_DEFAULTS.url),
  };
}