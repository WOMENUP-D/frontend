/** A profession's colour, from the portal's own category palette (`data-cat`):
 *  ten different ones, so no two cards look alike. */
const COLOURS: Record<string, string> = {
  "python-developer": "digital_safety",
  "data-analyst": "leadership",
  "data-scientist": "financial_literacy",
  "qa-tester": "parenting",
  "web-developer": "vocational_skills",
  "java-developer": "entrepreneurship",
  accountant: "health",
  marketer: "mentorship_networking",
  "ux-ui-designer": "international",
  "sales-manager": "volunteering",
};

export function colourOf(slug: string): string {
  return COLOURS[slug] ?? "vocational_skills";
}
