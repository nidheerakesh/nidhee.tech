import type { Metadata } from "next";
import type { ReactNode } from "react";
import { body, display, mono } from "./fonts";
import { sideScript } from "@/lib/side";
import "./globals.css";

export const metadata: Metadata = { title: "Nidhi Rakesh" };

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
