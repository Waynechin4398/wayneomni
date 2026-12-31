// Trim visitor input: drop null and zero-width characters, cap the length.
export const clean = (value, max) =>
  String(value ?? "")
    .replace(/\u0000/g, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim()
    .slice(0, max);
