import type { ReactNode } from "react";
import { pageMetadata } from "@/i18n/server";

export function generateMetadata() {
  return pageMetadata({ title: "nav.professions", description: "meta.professions.desc" });
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
