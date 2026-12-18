import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const siteUrl = "https://meeting-action-extractor-omega.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Meeting Action Extractor — AI Digital FTE Demo",
  description:
    "Turn messy meeting notes into structured action items, decisions, and open questions. Built with a governed SKILL.md, Next.js, and Groq.",
  keywords: ["meeting action items", "AI worker", "digital FTE", "Groq", "Next.js", "meeting notes extractor"],
  openGraph: {
    title: "Meeting Action Extractor — AI Digital FTE Demo",
    description: "Extract action items, decisions, and open questions from meeting notes with a governed AI worker.",
    url: siteUrl,
    siteName: "Meeting Action Extractor",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Meeting Action Extractor app preview" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Meeting Action Extractor — AI Digital FTE Demo",
    description: "Turn messy meeting notes into structured action items, decisions, and open questions.",
    images: ["/og.png"],
  },
};

/** Root layout with theme provider and SEO metadata. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.variable}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
