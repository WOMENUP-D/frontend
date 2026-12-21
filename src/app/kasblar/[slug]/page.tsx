"use client";

/**
 * One profession: the vacancies open now, then what the work asks for, skill
 * by skill, each with the courses that teach it.
 *
 * The skills hang on one branch because they are a sequence, first things
 * first, and the bud on each says where she stands: open when she has the
 * skill, half open while she is learning it, a ring when she does not have it
 * yet. She says so herself: the courses are on partner sites that report
 * nothing back. The word is always there too, so nothing rests on the drawing.
 *
 * What the work pays, how far she is and where to start stay beside all of it.
 *
 * When the job board is not connected the vacancies section is absent rather
 * than an empty box: the rest of the page stands on its own.
 */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n";
import { portal, type ProfessionSkill, type SkillStanding } from "@/services/portal";
import { useVacancyBoardShown, vacancyFailureReason } from "@/services/vacancyBoard";
import { DirectionMark } from "@/components/DirectionMark";
import { lookOf } from "@/components/professions/look";
import { usePay } from "@/components/professions/usePay";
import { ErrorNote } from "@/components/ui";
import { SignInLink } from "@/components/auth/SignInLink";
import { useApi } from "@/components/learning/useApi";
import { VacancyCard, VacancyCardSkeleton } from "@/components/vacancies/VacancyCard";
import type { MessageKey } from "@/i18n";

const SHOWN_VACANCIES = 4;
const STANDINGS: SkillStanding[] = ["missing", "learning", "known"];

export default function ProfessionPage() {
  const { t, tx } = useI18n();
  const { slug } = useParams<{ slug: string }>();
  const { data, loading, error, retry } = useApi(() => portal.profession(slug), [slug]);
  const boardShown = useVacancyBoardShown();
  const pay = usePay();
  // Her marks since the page loaded, over what the server sent.
  const [marks, setMarks] = useState<Record<string, SkillStanding>>({});

  const back = (
    <Link href="/kasblar" className="jb-back">
      {t("kasb.back")}
    </Link>
  );

  if (error) {
    return (
      <main className="wrap page jb-page">
        {back}
        <div className="stack" style={{ gap: 12 }}>
          <ErrorNote message={t("lms.err.title")} />
          <button type="button" className="btn btn-outline" onClick={retry}>
            {t("lms.err.retry")}
          </button>
        </div>
      </main>
    );
  }
  if (!loading && !data) {
    return (
      <main className="wrap page jb-page">
        {back}
        <h1 className="jb-h1">{t("kasb.notFound")}</h1>
        <p className="jb-lead">{t("kasb.notFoundHint")}</p>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="wrap page jb-page" aria-busy="true">
        {back}
        <span className="skeleton" style={{ display: "block", height: 48, maxWidth: 420 }} />
        <span className="skeleton" style={{ display: "block", height: 280, marginTop: 28 }} />
      </main>
    );
  }

  const skills = data.skills.map((skill) =>
    marks[skill.slug] ? { ...skill, standing: marks[skill.slug] } : skill,
  );
  const core = skills.filter((skill) => skill.core);
  const known = core.filter((skill) => skill.standing === "known").length;

  // The first core skill she does not have and the catalogue can teach.
  const first = skills.find(
    (skill) => skill.core && skill.standing !== "known" && skill.courses.length > 0,
  );

  return (
    <main className="wrap page jb-page prf-page" data-cat={lookOf(data.slug).colour}>
      {back}
      <header className="jb-hero">
        <h1 className="jb-h1">{tx(data.title_i18n)}</h1>
        <p className="jb-lead">{tx(data.summary_i18n)}</p>
      </header>

      <aside className="prf-side" aria-labelledby="prf-pay">
        <DirectionMark kind={lookOf(data.slug).mark} />
        <h2 id="prf-pay">{t("kasb.pay.title")}</h2>
        <p className="prf-pay">
          <strong>{pay(data.salary)}</strong> {t("kasb.pay.unit")}
        </p>
        {data.fit ? (
          <div className="prf-progress">
            <p aria-live="polite">{t("kasb.fit", { known, total: core.length })}</p>
            <span className="prf-bar" aria-hidden="true">
              <span style={{ width: `${core.length ? (100 * known) / core.length : 0}%` }} />
            </span>
          </div>
        ) : (
          <p className="prf-progress">
            {t("kasb.signIn")}{" "}
            <SignInLink className="jb-inline-link">{t("car.signInCta")}</SignInLink>
          </p>
        )}
        {first && (
          <a href={`#${first.slug}`} className="btn btn-primary prf-start">
            {t("kasb.start", { skill: tx(first.name_i18n) })}
          </a>
        )}
        <p className="prf-source">
          {t("kasb.pay.note")}{" "}
          <a href={data.salary.source.url} target="_blank" rel="noopener noreferrer nofollow">
            {t("kasb.pay.source", { name: data.salary.source.name, year: data.salary.source.year })}
          </a>
        </p>
      </aside>

      <div className="prf-main">

      {boardShown && <Vacancies query={data.vacancy_query} />}

      <section className="prf-section" aria-labelledby="prf-skills">
        <h2 id="prf-skills" className="prf-h2">{t("kasb.skills")}</h2>
        <p className="jb-muted prf-lead">{t("kasb.skills.lead")}</p>
        <ol className="prf-branch">
          {skills.map((skill) => (
            <Skill
              key={skill.slug}
              skill={skill}
              onMark={(standing) => setMarks((now) => ({ ...now, [skill.slug]: standing }))}
            />
          ))}
        </ol>
      </section>
      </div>
    </main>
  );
}

function Skill({
  skill,
  onMark,
}: {
  skill: ProfessionSkill;
  onMark: (standing: SkillStanding) => void;
}) {
  const { t, tx, apiLocale } = useI18n();
  // Courses in her language first; inside a language the order is the
  // curriculum's own (the sort is stable).
  const other = (language: string | null) => Number(language !== apiLocale);
  const courses = [...skill.courses].sort((a, b) => other(a.language) - other(b.language));
  return (
    <li id={skill.slug} className={`prf-skill is-${skill.standing ?? "missing"}`}>
      <div className="prf-skill-head">
        <h3>{tx(skill.name_i18n)}</h3>
        {!skill.core && <span className="prf-plus">{t("kasb.plus")}</span>}
        {skill.standing && <Mark skill={skill} current={skill.standing} onMark={onMark} />}
      </div>
      {skill.note_i18n && <p className="prf-note">{tx(skill.note_i18n)}</p>}
      {courses.length === 0 ? (
        <p className="jb-muted">{t("kasb.gap")}</p>
      ) : (
        <ul className="prf-courses">
          {courses.map((course) => (
            <li key={course.id}>
              <Link href={`/dasturlar/${course.id}`}>{tx(course.title_i18n)}</Link>
              <span>
                {[
                  course.language ? t(`pr.lang.${course.language}` as MessageKey) : null,
                  course.provider,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** Not yet, learning, know it. Shown at once and put back if it did not save. */
function Mark({
  skill,
  current,
  onMark,
}: {
  skill: ProfessionSkill;
  current: SkillStanding;
  onMark: (standing: SkillStanding) => void;
}) {
  const { t, tx } = useI18n();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function choose(next: SkillStanding) {
    if (saving || next === current) return;
    setSaving(true);
    setFailed(false);
    onMark(next);
    try {
      await portal.markProfessionSkill(skill.slug, next);
    } catch {
      onMark(current);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <fieldset className="prf-mark" aria-busy={saving}>
      <legend className="sr-only">{tx(skill.name_i18n)}</legend>
      {STANDINGS.map((standing) => (
        <label key={standing} className={standing === current ? "is-on" : undefined}>
          <input
            type="radio"
            className="sr-only"
            name={`mark-${skill.slug}`}
            checked={standing === current}
            onChange={() => choose(standing)}
          />
          {t(`kasb.st.${standing}` as MessageKey)}
        </label>
      ))}
      {failed && <p role="alert">{t("kasb.markFailed")}</p>}
    </fieldset>
  );
}

function Vacancies({ query }: { query: string }) {
  const { t } = useI18n();
  const { data, loading, error } = useApi(async () => {
    try {
      const page = await portal.vacancies.search(
        new URLSearchParams({ q: query, per_page: String(SHOWN_VACANCIES) }),
      );
      return page.items;
    } catch (cause) {
      // Not connected at all: nothing to say, so nothing to show.
      if (vacancyFailureReason(cause) === "provider_unconfigured") return null;
      throw cause;
    }
  }, [query]);

  if (!loading && !error && !data) return null;
  return (
    <section className="prf-section" aria-labelledby="prf-vacancies" aria-busy={loading}>
      <div className="prf-section-head">
        <h2 id="prf-vacancies" className="prf-h2">{t("kasb.vacancies")}</h2>
        <Link href={`/vakansiyalar?q=${encodeURIComponent(query)}`} className="jb-inline-link">
          {t("kasb.vacancies.all")}
        </Link>
      </div>
      {error ? (
        <p className="jb-muted">{t("kasb.vacancies.error")}</p>
      ) : data && data.length === 0 ? (
        <p className="jb-muted">{t("kasb.vacancies.none")}</p>
      ) : (
        <ul className="vc-list">
          {loading || !data
            ? [0, 1].map((i) => <VacancyCardSkeleton key={i} />)
            : data.map((item) => <VacancyCard key={item.id} item={item} />)}
        </ul>
      )}
    </section>
  );
}
