import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Metadata, Viewport } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

import { ThemeProvider } from "@/components/Providers";
import { SlideSuspense } from "@/components/SlideSuspense";
import { NavBar } from "@/components/nav-bar";
import { NavItems } from "@/features/home/components/nav-items";
import { getOwnerData } from "@/features/owner/owner-queries";
import { buildRootLayoutMetadata } from "@/lib/site/metadata";

import "./globals.css";

const THEME_COLOR_SCHEME_SCRIPT =
  "try{var t=localStorage.getItem('theme');var m=document.querySelector('meta[name=\"color-scheme\"]');if(m)m.content=t==='dark'||t==='light'?t:'light dark'}catch(e){}";

export const ensureStatic = "shell";

export async function generateMetadata(): Promise<Metadata> {
  const ownerData = getOwnerData();

  return buildRootLayoutMetadata(ownerData);
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

function NavItemsSkeleton() {
  return <Skeleton variant="pill" className="h-12 w-68.25" />;
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const contactEmail = getOwnerData().email;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: THEME_COLOR_SCHEME_SCRIPT,
          }}
        />
        <link
          rel="preconnect"
          href="https://tiles.openfreemap.org"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
        >
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <NuqsAdapter>
            <ScrollArea className="h-screen">
              <main id="main" className="w-full">
                <NavBar contactEmail={contactEmail}>
                  <SlideSuspense fallback={<NavItemsSkeleton />}>
                    <NavItems />
                  </SlideSuspense>
                </NavBar>
                {children}
              </main>
            </ScrollArea>
          </NuqsAdapter>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
