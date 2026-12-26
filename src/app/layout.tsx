import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "From Vine to Glass | A cinematic prototype",
  description:
    "An experimental cinematic journey from vineyard to glass. A winery experience in progress.",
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
