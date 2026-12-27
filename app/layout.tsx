import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ludhiana Burrito · Sector 32 | Zomato Lite",
  description:
    "Golden burritos, loaded wraps and honest reviews. See what foodies say about Ludhiana Burrito in Sector 32 and share your own rating.",
};

export const viewport: Viewport = {
  themeColor: "#e23744",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} min-h-screen font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
