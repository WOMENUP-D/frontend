import type { MarkKind } from "@/components/DirectionMark";

/** A profession's plant and colour, both from the portal's own set: the six
 *  drawings of the direction cards and the category palette (`data-cat`).
 *  Neighbours on the page never share either. */
const LOOKS: Record<string, { mark: MarkKind; colour: string }> = {
  "python-developer": { mark: "digital_safety", colour: "digital_safety" },
  "data-analyst": { mark: "leadership", colour: "leadership" },
  "data-scientist": { mark: "health", colour: "financial_literacy" },
  "qa-tester": { mark: "parenting", colour: "parenting" },
  "web-developer": { mark: "vocational_skills", colour: "vocational_skills" },
  "java-developer": { mark: "entrepreneurship", colour: "entrepreneurship" },
  accountant: { mark: "health", colour: "health" },
  marketer: { mark: "vocational_skills", colour: "mentorship_networking" },
  "ux-ui-designer": { mark: "digital_safety", colour: "international" },
  "sales-manager": { mark: "leadership", colour: "volunteering" },
};

export function lookOf(slug: string) {
  return LOOKS[slug] ?? { mark: "vocational_skills" as const, colour: "vocational_skills" };
}
