// Central business configuration for Pranay Traders.

// TODO: official profile URLs. Replace a marker below, or set the matching
// VITE_* variable at build time. Values containing "TODO" are not linked.
const SOCIAL_FALLBACKS = {
  linkedin: "TODO_LINKEDIN_URL",
  instagram: "TODO_INSTAGRAM_URL",
  facebook: "TODO_FACEBOOK_URL",
  instagramHandle: "TODO_INSTAGRAM_HANDLE",
} as const;

function configuredUrl(envValue: string | undefined, fallback: string): string {
  const candidate = (envValue ?? "").trim() || fallback;
  if (!candidate || candidate.includes("TODO")) return "";
  if (!/^https:\/\//i.test(candidate)) return "";
  return candidate;
}

function configuredHandle(envValue: string | undefined, fallback: string): string {
  const candidate = (envValue ?? "").trim() || fallback;
  if (!candidate || candidate.includes("TODO")) return "";
  return candidate;
}

export const BUSINESS = {
  name: "Pranay Traders",
  tagline: "Graded Hardwood Charcoal, Direct from Andhra Pradesh",
  subTagline: "Full-Truckload Supply Across India",
  location: "Andhra Pradesh, India",
  hours: "8 am to 9 pm",
  // Buyers collect from the yard only. Tadipatri is not a pickup point.
  yard: {
    town: "Kondapuram",
    address:
      "2/67/A, Chowtapalle, West Street, Kondapuram, Andhra Pradesh 516444",
  },
  office: { town: "Tadipatri", address: "Andhra Pradesh" },
  phoneDisplay: "+91 99486 82259",
  phoneRaw: "+919948682259",
  whatsapp: "919948682259",
  emailPrimary: "contact@pranaytraders.com",
  // Icons render only when a real https URL is configured.
  showSocials: true,
  linkedin: configuredUrl(import.meta.env.VITE_LINKEDIN_URL, SOCIAL_FALLBACKS.linkedin),
  instagram: configuredUrl(
    import.meta.env.VITE_INSTAGRAM_URL,
    SOCIAL_FALLBACKS.instagram,
  ),
  instagramHandle: configuredHandle(
    import.meta.env.VITE_INSTAGRAM_HANDLE,
    SOCIAL_FALLBACKS.instagramHandle,
  ),
  facebook: configuredUrl(import.meta.env.VITE_FACEBOOK_URL, SOCIAL_FALLBACKS.facebook),
  linkedinName: "Pranay Traders",
  mapsEmbed:
    "https://www.google.com/maps?q=Andhra+Pradesh,+India&output=embed",
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${BUSINESS.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mailtoLink(to: string, subject?: string, body?: string) {
  // Mail apps show "+" literally, so spaces must be %20 (URLSearchParams uses "+").
  const encode = (s: string) => encodeURIComponent(s.replace(/\r?\n/g, "\r\n"));
  const parts: string[] = [];
  if (subject) parts.push(`subject=${encode(subject)}`);
  if (body) parts.push(`body=${encode(body)}`);
  return parts.length ? `mailto:${to}?${parts.join("&")}` : `mailto:${to}`;
}
