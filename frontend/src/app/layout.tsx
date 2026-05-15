import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: "EventPass | Modern Event Registration & QR Validation",
  description: "The complete platform for event management, QR ticketing, and gate entry validation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body 
        className="font-sans antialiased bg-background text-foreground"
        suppressHydrationWarning
      >
        <Navbar />
        <main>{children}</main>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
