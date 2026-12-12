import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ứng dụng Thời tiết",
  description: "Ứng dụng dự báo thời tiết được xây dựng với Next.js",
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
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
