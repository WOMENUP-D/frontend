"use client";

/**
 * Ten professions to choose between, two rows of five.
 *
 * The figure she reads first is the pay: it is what makes the skills under it
 * worth learning. Each card is a low rectangle in a colour of its own.
 */

import Link from "next/link";
import { useI18n } from "@/i18n";
import { portal } from "@/services/portal";
import { colourOf } from "@/components/professions/colour";
import { usePay } from "@/components/professions/usePay";
import { ErrorNote } from "@/components/ui";
import { useApi } from "@/components/learning/useApi";

export default function ProfessionsPage() {
  const { t, tx } = useI18n();
  const pay = usePay();
  const { data, loading, error, retry } = useApi(() => portal.professions(), []);

  return (
    <main className="wrap page jb-page">
      <header className="jb-hero">
        <h1 className="jb-h1">{t("kasb.title")}</h1>
        <p className="jb-lead">{t("kasb.lead")}</p>
      </header>

      {error ? (
        <div className="stack" style={{ gap: 12 }}>
          <ErrorNote message={t("lms.err.title")} />
          <button type="button" className="btn btn-outline" onClick={retry}>
            {t("lms.err.retry")}
          </button>
        </div>
      ) : (
        <>
          <ul className="prf-grid" aria-busy={loading}>
            {loading || !data
              ? Array.from({ length: 10 }, (_, i) => (
                  <li key={i} className="prf-card skeleton" aria-hidden="true" />
                ))
              : data.map((item) => (
                  <li key={item.slug} className="prf-card" data-cat={colourOf(item.slug)}>
                    <h2>
                      <Link href={`/kasblar/${item.slug}`}>{tx(item.title_i18n)}</Link>
                    </h2>
                    <p className="prf-pay">
                      <strong>{pay(item.salary)}</strong> {t("kasb.pay.unit")}
                    </p>
                    <p className="prf-asks">
                      {item.skills.slice(0, 2).map((skill) => tx(skill)).join(", ")}
                    </p>
                  </li>
                ))}
          </ul>
          <p className="jb-muted prf-paynote">{t("kasb.pay.note")}</p>
        </>
      )}
    </main>
  );
}
