import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/auth/auth-provider";
import { VerifyEmailBanner } from "@/components/auth/verify-email-banner";
import { VerifyEmailSessionSync } from "@/components/auth/verify-email-session-sync";
import { SiteChrome } from "@/components/site-chrome";
import { cn } from "@/lib/utils";
import { buildPageMetadata, homeMetadata } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = buildPageMetadata();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          geistSans.variable,
          geistMono.variable
        )}
      >
        <ThemeProvider>
          <Toaster />
          <AuthProvider>
            <SiteChrome />
            <VerifyEmailBanner />
            <Suspense fallback={null}>
              <VerifyEmailSessionSync />
            </Suspense>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
