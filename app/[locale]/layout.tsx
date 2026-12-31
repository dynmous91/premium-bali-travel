import type { Metadata } from "next";
import Script from "next/script";
import { SiteTracking } from "@/components/SiteTracking";
import { WebMcpTools } from "@/components/WebMcpTools";
import { defaultLocale, isLocale } from "@/lib/locales";
import { siteUrl } from "@/lib/site";
import "../globals.css";
import "../fleet-images.css";
import "../conversion.css";
import "../info-page.css";
import "../landing-page.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: {
    "codex-preview": "development",
  },
  icons: {
    apple: "/apple-icon.png",
    icon: "/favicon.png",
    shortcut: "/favicon.png",
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  return (
    <html lang={isLocale(locale) ? locale : defaultLocale}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5N63MG4R');`,
          }}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18334126641"
          strategy="afterInteractive"
        />
        <Script id="google-ads-gtag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-18334126641');
          `}
        </Script>
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5N63MG4R"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
        </noscript>
        {children}
        <SiteTracking locale={isLocale(locale) ? locale : defaultLocale} />
        <WebMcpTools />
      </body>
    </html>
  );
}
