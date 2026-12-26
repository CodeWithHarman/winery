import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "From Vine to Glass | A cinematic prototype",
  description:
    "An experimental journey from a single grape to the vineyard. A winery experience in progress.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
