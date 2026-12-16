import type { Metadata } from "next";
import { STRINGS } from "@/lib/strings";
import "./globals.css";

export const metadata: Metadata = {
  title: STRINGS.app.defaultName,
  description: STRINGS.app.subtitle,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
