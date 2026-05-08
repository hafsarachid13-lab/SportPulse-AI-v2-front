import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getImportanceLabel(article) {
  if (article?.importance) return article.importance;
  const score = article?.importance_score ?? article?.aiScore ?? 0;
  if (score >= 80) return "haute";
  if (score >= 50) return "moyenne";
  if (score >= 20) return "basse";
  return "normale";
}
