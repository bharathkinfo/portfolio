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
  title: "Bharath K | Generative AI Engineer & Full-Stack Developer",
  description:
    "Portfolio of Bharath K, Generative AI engineer and full-stack developer. I build RAG-based AI agents, FastAPI and Node.js backends, and AI hardware like B-Smart Glass.",
  keywords: [
    "Bharath K",
    "Full Stack Developer",
    "Next.js Developer",
    "MERN Stack",
    "AI Automation",
    "LangGraph",
    "RAG",
    "FastAPI",
    "Freelancer",
    "Karur",
    "Tamil Nadu",
    "Portfolio"
  ],
  metadataBase: new URL("https://bharathk.online"),
  openGraph: {
    title: "Bharath K | Generative AI Engineer & Full-Stack Developer",
    description:
      "Portfolio of Bharath K, Generative AI engineer and full-stack developer. I build RAG-based AI agents, FastAPI and Node.js backends, and AI hardware like B-Smart Glass.",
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-indigo focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <SmoothScroll>
          {children}
          <AIChatbot />
        </SmoothScroll>
      </body>
    </html>
  );
}
