import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

import { OfflineIndicator } from "@/components/layout/offline-indicator";
import { RuntimePreferences } from "@/components/layout/runtime-preferences";
import { ServiceWorkerRegister } from "@/components/layout/service-worker-register";
import { ThemeColorSync } from "@/components/layout/theme-color-sync";
import { MotionProvider } from "@/components/motion/motion-provider";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { pwaConfig } from "@/config/pwa.config";
import { siteConfig } from "@/config/site";

import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
});

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  metadataBase: siteConfig.metadataBase,
  applicationName: siteConfig.name,
  title: siteConfig.home.title,
  description: siteConfig.home.description,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "default",
  },
  icons: {
    apple: pwaConfig.appleTouchIcon,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: pwaConfig.themeColor.light },
    { media: "(prefers-color-scheme: dark)", color: pwaConfig.themeColor.dark },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang={siteConfig.language}
      suppressHydrationWarning
      className={`${bricolageGrotesque.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-dvh bg-bg font-sans text-fg antialiased">
        <ThemeProvider>
          <MotionProvider>
            <ThemeColorSync />
            <RuntimePreferences />
            <ServiceWorkerRegister />
            <OfflineIndicator />
            {children}
          </MotionProvider>
        </ThemeProvider>
        {process.env.VERCEL === "1" ? <Analytics /> : null}
      </body>
    </html>
  );
}
