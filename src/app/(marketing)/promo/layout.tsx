import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/promo");

export default function PromoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
