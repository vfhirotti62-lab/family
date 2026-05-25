import type { Metadata, Viewport } from "next";
import { M_PLUS_Rounded_1c } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";

const mplus = M_PLUS_Rounded_1c({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-mplus",
});

export const metadata: Metadata = {
  title: "FamilyFlow AI",
  description: "忙しい親のためのAI生活アシスタント",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#FDFBF7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${mplus.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-text-main pb-20 md:pb-0">
        <header className="sticky top-0 z-50 glass-effect py-3 px-4 flex justify-between items-center max-w-md mx-auto md:max-w-xl w-full border-b border-gray-100">
          <h1 className="font-bold text-xl text-primary flex items-center gap-2">
            FamilyFlow<span className="text-sm font-medium text-text-light bg-orange-100 px-2 py-0.5 rounded-full">AI</span>
          </h1>
        </header>
        <main className="flex-1 w-full max-w-md mx-auto md:max-w-xl p-4">
          {children}
        </main>
        <Navigation />
      </body>
    </html>
  );
}
