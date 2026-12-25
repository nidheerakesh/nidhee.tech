import type { Metadata } from "next";
import type { ReactNode } from "react";
import { body, display, mono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Nidhi Rakesh" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-side="sweet" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
