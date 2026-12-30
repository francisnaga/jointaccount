import type { Metadata } from "next";
import "@fontsource-variable/source-sans-3";
import "./globals.css";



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
    title: "Joint Account",
  },
  icons: {
    icon: [
      { url: "/icon192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0A2F5C" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1C1E" },
  ],
};

import { ThemeProvider } from "@/components/ThemeProvider";
import { LoadingToast } from "@/components/LoadingToast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased font-sans">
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
