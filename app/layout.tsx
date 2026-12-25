import type { Metadata } from "next";
import type { ReactNode } from "react";
import { body, display, mono } from "./fonts";
import { profile } from "@/content/profile";
import { sideScript } from "@/lib/side";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nidhee.tech"),
  title: { default: "Nidhi Rakesh | Machine learning and security", template: "%s | Nidhi Rakesh" },
  description: profile.statement,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: profile.name, url: "./", images: [{ url: "/share.png", width: 1200, height: 630, alt: "Nidhi Rakesh, beside a layer cake cut open" }] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-side="sweet"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sideScript }} />
        <noscript><style>{"[data-side-switch]{display:none!important}"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
