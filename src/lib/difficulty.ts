export const DIFFICULTIES = ["basic", "intermediate", "advanced"] as const;

export const DIFFICULTY_LABEL: Record<(typeof DIFFICULTIES)[number], string> = {
  basic: "Cơ bản",
  intermediate: "Trung bình",
  advanced: "Nâng cao",
};
