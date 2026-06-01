import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Joint Bank",
    template: "%s | Joint Bank",
  },
  description: "Manage your shared finances with trust and transparency.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Joint Bank",
  },
  icons: {
    apple: "/icon512_maskable.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

import { ThemeProvider } from "@/components/ThemeProvider";
import { LoadingToast } from "@/components/LoadingToast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${outfit.variable} ${inter.variable}`}>
      <body className="antialiased font-inter">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <LoadingToast />
          {children}
          <script
            dangerouslySetInnerHTML={{
              __html: `
                if ('serviceWorker' in navigator && window.isSecureContext) {
                  window.addEventListener('load', async function() {
                    try {
                      await navigator.serviceWorker.register('/sw.js')
                      console.log('ServiceWorker registration successful')
                    } catch (err) {
                      console.warn('ServiceWorker registration failed; push notifications will be disabled.', err)
                    }
                  })
                } else {
                  console.warn('Service worker/push is unavailable in this browser or context.')
                }
              `,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
