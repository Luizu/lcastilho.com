export const CANONICAL_DOMAIN = "lcastilho.com";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Fall through to default localhost URL when NEXT_PUBLIC_SITE_URL is invalid.
    }
  }
  return "http://localhost:3000";
}
