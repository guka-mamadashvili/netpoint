import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "NETPOINT — Infrastructure engineering", template: "%s | NETPOINT" },
  description: "IT infrastructure and low-voltage engineering, from design to implementation.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: { icon: [{ url: "/logo-favicon.webp", type: "image/webp" }] },
  openGraph: { type: "website", siteName: "NETPOINT", title: "NETPOINT — Infrastructure engineering", description: "IT infrastructure and low-voltage engineering, from design to implementation." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
