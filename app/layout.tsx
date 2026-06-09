import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/app/app-providers";
import { ServiceWorkerRegistration } from "@/components/app/service-worker-registration";

export const metadata: Metadata = {
  title: "Momentum",
  description: "Premium mobile-first productivity, habits, streaks, and planning.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Momentum"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0A101F" }
  ]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <AppProviders>
          {children}
          <ServiceWorkerRegistration />
        </AppProviders>
      </body>
    </html>
  );
}
