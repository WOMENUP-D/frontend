import { useI18n } from "@/i18n";
import type { SalaryHint } from "@/services/portal";

/** The pay as words: a range, a floor or a typical figure — whichever the
 *  source gave. The unit is written beside it by the caller. */
export function usePay() {
  const { t } = useI18n();
  return ({ low, high, typical }: SalaryHint): string => {
    if (low !== null && high !== null) return t("kasb.pay.range", { low, high });
    if (low !== null) return t("kasb.pay.from", { low });
    return t("kasb.pay.about", { typical: typical ?? "" });
  };
}
