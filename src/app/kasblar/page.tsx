"use client";

/**
 * Ten professions to choose between, three to a row.
 *
 * The figure she reads first is the pay: it is what makes the skills under it
 * worth learning, and the only colour on a cool white card. The last row has
 * one profession and room for two, so it asks the woman who has read this far
 * without choosing whether she would like help.
 */

import Link from "next/link";
import { useI18n } from "@/i18n";
import { portal } from "@/services/portal";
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
                  <li key={item.slug} className="prf-card">
                    <h2>
                      <Link href={`/kasblar/${item.slug}`}>{tx(item.title_i18n)}</Link>
                    </h2>
                    <p className="prf-pay">
                      <strong>{pay(item.salary)}</strong> {t("kasb.pay.unit")}
                    </p>
                    <p className="prf-asks">
                      {item.skills.slice(0, 3).map((skill) => tx(skill)).join(", ")}
                    </p>
                  </li>
                ))}
            {!loading && data && (
              <li className="prf-card prf-unsure">
                <h2>{t("kasb.unsure.title")}</h2>
                <p>{t("kasb.unsure.text")}</p>
                <Link href="/kabinet/diagnostika" className="btn btn-primary">
                  {t("kasb.unsure.cta")}
                </Link>
              </li>
            )}
          </ul>
          <p className="jb-muted prf-paynote">{t("kasb.pay.note")}</p>
        </>
      )}
    </main>
  );
}
