import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meeting Action Extractor — Digital FTE Demo",
  description:
    "A Digital FTE that turns raw meeting notes into structured action items, decisions, and open questions — built on a governed SKILL.md and validated with an eval set.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
