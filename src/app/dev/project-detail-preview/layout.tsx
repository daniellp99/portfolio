import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Project detail redesign previews",
  description:
    "Temporary visual comparison routes for project detail redesign options. Not indexed.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function ProjectDetailPreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
