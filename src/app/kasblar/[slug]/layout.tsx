import type { ReactNode } from "react";
import { translateField } from "@/i18n/core";
import { getServerLocale, pageMetadata, serverFetch, textMetadata } from "@/i18n/server";
import type { ProfessionDetail } from "@/services/portal";

/** The profession's own name in `<head>`; the section's when the API is away. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await serverFetch<ProfessionDetail>(`/professions/${encodeURIComponent(slug)}`);
  if (!item) return pageMetadata({ title: "nav.professions", description: "meta.professions.desc" });
  const locale = await getServerLocale();
  return textMetadata(translateField(locale, item.title_i18n), translateField(locale, item.summary_i18n));
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
