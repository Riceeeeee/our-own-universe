import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const nunito = localFont({
  src: "../../public/fonts/nunito-variable.ttf",
  weight: "200 1000",
  variable: "--font-nunito",
  display: "swap",
});

const mali = localFont({
  src: [
    {
      path: "../../public/fonts/mali-regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/mali-semibold.ttf",
      weight: "500 700",
      style: "normal",
    },
  ],
  variable: "--font-mali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Our Own Universe · Quang & Linh",
  description:
    "Một thế giới nhỏ, hai trái tim. Góc yêu thương của Quang và Linh, từ 15.09.2025.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Our Universe",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#E9DDFB",
  width: "device-width",
  initialScale: 1,
};

import { BackgroundMusic } from "@/components/BackgroundMusic";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${nunito.variable} ${mali.variable} antialiased`}>
        {children}
        <BackgroundMusic />
      </body>
    </html>
  );
}
