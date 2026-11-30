import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import AIChatbot from "@/components/ui/AIChatbot";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bharath K | AI Engineer & Full-Stack Developer",
  description:
    "Portfolio of Bharath K. I build scalable MERN & Next.js web applications, AI automation workflows, and IoT solutions.",
  keywords: [
    "Bharath K",
    "Full Stack Developer",
    "Next.js Developer",
    "MERN Stack",
    "AI Automation",
    "Make.com",
    "Freelancer",
    "Karur",
    "Tamil Nadu",
    "Portfolio"
  ],
  metadataBase: new URL("https://bharathk.online"),
  openGraph: {
    title: "Bharath K | AI Engineer & Full-Stack Developer",
    description:
      "Portfolio of Bharath K. I build scalable MERN & Next.js web applications, AI automation workflows, and IoT solutions.",
    url: "https://bharathk.online",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f4ee",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-porcelain text-ink">
        <SmoothScroll>
          {children}
          <AIChatbot />
        </SmoothScroll>
      </body>
    </html>
  );
}
