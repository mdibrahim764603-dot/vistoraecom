import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';
import StickyContactButtons from '@/components/StickyContactButtons';
import FacebookPixel from '@/components/FacebookPixel';
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: `${SITE_NAME} — Premium Home Solutions`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: ['sanitaryware', 'bathware', 'kitchenware', 'tiles', 'showers', 'faucets', 'Bangladesh', 'VISTORA'],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_BD',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Premium Home Solutions`,
    description: SITE_DESCRIPTION,
    url: '/',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: `${SITE_NAME} premium home solutions` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Premium Home Solutions`,
    description: SITE_DESCRIPTION,
    images: ['/og.png'],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  icons: { icon: '/api/branding/favicon' },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.className} dark`} style={{ colorScheme: 'dark' }} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="antialiased bg-t-bg text-t-primary transition-colors duration-300">
        <ThemeProvider>
          <FacebookPixel />
          {children}
          <StickyContactButtons />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  '@id': `${getSiteUrl()}/#organization`,
                  name: SITE_NAME,
                  url: getSiteUrl(),
                  logo: `${getSiteUrl()}/logo-light-trimmed.png`,
                  description: SITE_DESCRIPTION,
                },
                {
                  '@type': 'WebSite',
                  '@id': `${getSiteUrl()}/#website`,
                  name: SITE_NAME,
                  url: getSiteUrl(),
                  publisher: { '@id': `${getSiteUrl()}/#organization` },
                  potentialAction: {
                    '@type': 'SearchAction',
                    target: `${getSiteUrl()}/products?search={search_term_string}`,
                    'query-input': 'required name=search_term_string',
                  },
                },
                {
                  '@type': 'LocalBusiness',
                  name: SITE_NAME,
                  url: getSiteUrl(),
                  image: `${getSiteUrl()}/og.png`,
                  address: { '@type': 'PostalAddress', addressCountry: 'BD', addressLocality: 'Dhaka' },
                  areaServed: 'Bangladesh',
                },
              ],
            }) }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
