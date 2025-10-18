import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BrandSight - AI Brand Monitoring",
  description:
    "Monitor your brand mentions across AI-generated content and LLMs. Desktop-optimized platform for comprehensive brand intelligence.",
  keywords: ["brand monitoring", "AI", "LLM", "competitive analysis", "brand intelligence", "desktop"],
  authors: [{ name: "BrandSight Team" }],
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
  robots: "index, follow",
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: "BrandSight - AI Brand Monitoring",
    description: "Monitor your brand mentions across AI-generated content and LLMs",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "BrandSight - AI Brand Monitoring",
    description: "Monitor your brand mentions across AI-generated content and LLMs",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
          <meta name="theme-color" content="#2563eb" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        </head>
        <body className={openSans.className}>
          {children}
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
