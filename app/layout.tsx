import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EV Charging Station Planner - VinFast Fleet",
  description: "Calculate charging station requirements for a mixed VinFast EV fleet on campus",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

