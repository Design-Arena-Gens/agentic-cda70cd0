import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Desert Weighbridge Console",
  description: "Operational dashboard for managing cargo weights in the caravan hub."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
