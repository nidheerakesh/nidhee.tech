import type { Metadata } from "next";
import type { ReactNode } from "react";
import { body, brush, display, hand, mono } from "./fonts";
import { profile } from "@/content/profile";
import { sideScript } from "@/lib/side";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nidhee.tech"),
  title: { default: "Nidhi Rakesh | Machine learning and security", template: "%s | Nidhi Rakesh" },
  description: profile.statement,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: profile.name, url: "./", images: [{ url: "/share.png", width: 1200, height: 630, alt: "Nidhi Rakesh, with a laptop drawn in whitener on black paper" }] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-side="dark"
      className={`${display.variable} ${body.variable} ${mono.variable} ${brush.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sideScript }} />
        <noscript><style>{"[data-side-switch]{display:none!important}"}</style></noscript>
      </head>
      <body>
        {/* Roughens the edge of anything drawn, the way whitener dries. */}
        <svg width="0" height="0" className="defs" aria-hidden="true"><filter id="rough" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="1" seed="4" result="wobble" />
            <feDisplacementMap in="SourceGraphic" in2="wobble" scale="5" xChannelSelector="R" yChannelSelector="G" result="drawn" />
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="8" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.7 1.3" />
            <feComposite in="drawn" operator="in" />
          </filter></svg>
        {children}
      </body>
    </html>
  );
}
