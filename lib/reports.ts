export type ReportKind = "listing" | "message" | "user";

export const REPORT_REASONS = [
  { value: "prohibited", label: "Prohibited item" },
  { value: "refrigerant", label: "Reclaimed or unverified refrigerant" },
  { value: "recalled", label: "Recalled item" },
  { value: "scam", label: "Scam or fake listing" },
  { value: "wrong_info", label: "Wrong part / misleading info" },
  { value: "other", label: "Something else" },
] as const;

/** For messages and people. */
export const CONDUCT_REASONS = [
  { value: "harassment", label: "Harassment, threats, or abusive language" },
  { value: "scam", label: "Scam or fraud" },
  { value: "spam", label: "Spam" },
  { value: "prohibited", label: "Selling prohibited or illegal items" },
  { value: "other", label: "Something else" },
] as const;

export function reasonsFor(kind: ReportKind): readonly { value: string; label: string }[] {
  return kind === "listing" ? REPORT_REASONS : CONDUCT_REASONS;
}

const ALL_REASONS = [...REPORT_REASONS, ...CONDUCT_REASONS];

export function reportReasonLabel(value: string) {
  return ALL_REASONS.find((r) => r.value === value)?.label ?? value;
}
