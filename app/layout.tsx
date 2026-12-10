import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorker } from "@/components/ServiceWorker";

export const metadata: Metadata = {
  title: "Mortal Lock",
  description: "Weekly NFL picks with friends. Bragging rights only.",
  applicationName: "Mortal Lock",
  // Opened from the iPhone home screen: full screen, black status bar, short name under the icon.
  appleWebApp: { capable: true, title: "Mortal Lock", statusBarStyle: "black" },
  icons: {
    icon: [{ url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
  // Next emits mobile-web-app-capable; older iOS versions only read the apple- prefixed tag.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0d0f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
