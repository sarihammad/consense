export const SITE_NAME = "Consense";
export const SITE_URL = "https://www.consense.pro";
export const TAGLINE = "Big decisions deserve more than one opinion";
export const SITE_DESCRIPTION =
  "Ask GPT, Claude, Gemini and DeepSeek the same question at once. Consense compares their independent reasoning and gives you one clear verdict, with a confidence score, where they disagree, and what could change the answer.";

/** Serialized for <script type="application/ld+json">; "<" escaped so a
 *  string in the data can never close the script tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#org` },
    },
    {
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, iOS, Android",
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      offers: [
        { "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free" },
        { "@type": "Offer", price: "19", priceCurrency: "USD", name: "Pro (monthly)" },
      ],
    },
  ],
};
