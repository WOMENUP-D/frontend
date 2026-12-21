"use client";

/**
 * Ten professions to choose between.
 *
 * An index, not a wall of cards: the names are what she compares, so they are
 * set large, one to a line, with what the work is and what it asks for beside
 * them. Signed in, a line also says how many of the core skills she has.
 */

import Link from "next/link";
import { useI18n } from "@/i18n";
import { portal } from "@/services/portal";
import { ErrorNote } from "@/components/ui";
import { useApi } from "@/components/learning/useApi";

export default function ProfessionsPage() {
  const { t, tn, tx } = useI18n();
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
        <ul className="prf-index" aria-busy={loading}>
          {loading || !data
            ? Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="prf-row" aria-hidden="true">
                  <span className="skeleton" style={{ height: 34, width: "70%" }} />
                  <span className="skeleton" style={{ height: 48 }} />
                </li>
              ))
            : data.map((item) => (
                <li key={item.slug} className="prf-row">
                  <h2 className="prf-name">
                    <Link href={`/kasblar/${item.slug}`}>{tx(item.title_i18n)}</Link>
                  </h2>
                  <div className="prf-about">
                    <p>{tx(item.summary_i18n)}</p>
                    <p className="prf-asks">{item.skills.map((skill) => tx(skill)).join(", ")}</p>
                  </div>
                  <p className="prf-count">
                    {tn("kasb.courses", item.course_count)}
                    {item.fit && item.fit.known > 0 && (
                      <span className="prf-fit">
                        {t("kasb.fit", { known: item.fit.known, total: item.fit.total })}
                      </span>
                    )}
                  </p>
                </li>
              ))}
        </ul>
      )}
    </main>
  );
}
