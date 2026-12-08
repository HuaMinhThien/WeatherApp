import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weather app",
  description: "Weather forecast application built with Next.js",
  icons: {
    icon: "/images/favicon-32x32.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
