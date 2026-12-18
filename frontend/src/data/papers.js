export function formatPaperTitle(paperName, paperTitle) {
  if (typeof paperTitle === "string" && paperTitle.trim()) {
    return paperTitle.trim();
  }
  return String(paperName || "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getShortPaperLabel(paperName, paperTitle) {
  const title = formatPaperTitle(paperName, paperTitle);
  if (!title) return "Paper";

  const colonIdx = title.indexOf(":");
  if (colonIdx > 0 && colonIdx <= 30) {
    return title.slice(0, colonIdx).trim();
  }

  if (title.length <= 32) {
    return title;
  }

  const truncated = title.slice(0, 30);
  const lastSpace = truncated.lastIndexOf(" ");
  const cleanCut = lastSpace > 14 ? truncated.slice(0, lastSpace) : truncated;
  return `${cleanCut.trim()}…`;
}
