import type { Metadata } from "next";
import { Toaster } from "sonner";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Wastelle — Smart Waste Collection & Recycling",
    template: "%s | Wastelle",
  },
  description:
    "Request doorstep waste pickup, track every kilogram, pay online and see how your waste is recycled.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
