import { COMPANY, SUB_BRAND } from "./brand";
import { env } from "./env";

/** One plain sentence for search results, link previews and AI answers. Keep it true: it is quoted word for word. */
export const SITE_DESCRIPTION = `${SUB_BRAND} by ${COMPANY} runs live online weekend workshops for working people in India, with recordings and a certificate anyone can check.`;

/** Shown when a page's link is shared, 1200 by 630. */
export const SHARE_PICTURE = { url: "/images/share.jpg", width: 1200, height: 630, alt: `${COMPANY} ${SUB_BRAND}: live weekend workshops` };

/** Pages that belong to one person or to staff. Search engines are asked to stay out. */
export const PRIVATE_PATHS = ["/admin", "/api/", "/cart", "/certificates", "/dashboard", "/join/", "/learn/", "/profile", "/reset-password", "/teach", "/wallet"];

export const PUBLIC_PATHS = ["/", "/courses", "/subscribe", "/refer", "/verify", "/contact", "/terms", "/privacy", "/refunds"];

/** For search engines and AI answers: who runs this site, and which site it is. */
export const SITE_FACTS = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${env.appUrl}/#organization`,
      name: COMPANY,
      alternateName: SUB_BRAND,
      url: env.appUrl,
      logo: new URL("/images/logo.webp", env.appUrl).href,
      description: SITE_DESCRIPTION,
      areaServed: { "@type": "Country", name: "India" },
    },
    { "@type": "WebSite", "@id": `${env.appUrl}/#website`, name: `${COMPANY} ${SUB_BRAND}`, url: env.appUrl, inLanguage: "en-IN", publisher: { "@id": `${env.appUrl}/#organization` } },
  ],
};
