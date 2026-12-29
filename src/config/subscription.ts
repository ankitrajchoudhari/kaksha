/**
 * The subscription plan. Selling it is not built yet, so the page says it is opening soon and
 * its buttons lead to a free account. Set the monthly price here once it is decided.
 */
export const SUBSCRIPTION: { monthlyPriceInr: number | null } = {
  monthlyPriceInr: null,
};

/** Organisations named under "Trusted by". Only list ones that have agreed to it. */
export const TRUSTED_BY = [
  { name: "IIT Madras", logo: "/images/trusted/iit-madras.webp", width: 572, height: 586 },
  { name: "IITM Research Park", logo: "/images/trusted/iitm-research-park.webp", width: 450, height: 348 },
];
