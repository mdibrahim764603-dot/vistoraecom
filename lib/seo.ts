export const SITE_NAME = 'VISTORA SANITARYWARE';
export const SITE_DESCRIPTION =
  "Bangladesh's premium destination for sanitaryware, bathware, kitchenware, tiles, showers and faucets.";

export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, '');
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  return 'http://localhost:5000';
}