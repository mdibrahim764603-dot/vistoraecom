import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';
import StickyContactButtons from '@/components/StickyContactButtons';
import FacebookPixel from '@/components/FacebookPixel';
import VisitorTracker from '@/components/VisitorTracker';
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || 'GTM-5H645CQR';
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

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
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.className} dark`} style={{ colorScheme: 'dark' }} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <Script id="google-tag-manager" strategy="beforeInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        ) : null}
      </head>
      <body className="antialiased bg-t-bg text-t-primary transition-colors duration-300">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <ThemeProvider>
          <FacebookPixel />
          <VisitorTracker />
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
