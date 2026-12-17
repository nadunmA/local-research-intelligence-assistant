export const PAPER_METADATA = {
  "2506.08311v3": {
    id: "2506.08311v3",
    title:
      "Understanding Automated Program Repair Agents through the Lens of Traceability: An Empirical Study",
    shortTitle: "APR Agents Traceability",
    venue: "Proc. ACM Softw. Eng. (ISSTA 2026)",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClass: "bg-indigo-600",
  },
  "2512.08706v1": {
    id: "2512.08706v1",
    title: "RESTifAI: LLM-Based Workflow for Reusable REST API Testing",
    shortTitle: "RESTifAI",
    venue: "ICSE 2026 Demo Track (arXiv)",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-600",
  },
  "jcp-06-00153": {
    id: "jcp-06-00153",
    title:
      "Fixing, Breaking, or Faking It? An Execution-Calibrated Evaluation of LLM Vulnerability Patching",
    shortTitle: "LLM Vulnerability Patching",
    venue: "J. Cybersecur. Priv. 2026",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-600",
  },
  "LIPIcs.ESEM.2026.20": {
    id: "LIPIcs.ESEM.2026.20",
    title: "FDRRestTest: Feedback-Driven Logical Testing for REST APIs",
    shortTitle: "FDRRestTest",
    venue: "ESEM 2026 (LIPIcs)",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-600",
  },
  "s11334-026-00657-1": {
    id: "s11334-026-00657-1",
    title:
      "Let's read the log: root cause analysis of railway test execution logs with large language models",
    shortTitle: "Railway Log RCA",
    venue: "Innov. Syst. Softw. Eng. 2026",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-600",
  },
};

export function getPaperMeta(paperName) {
  return (
    PAPER_METADATA[paperName] ?? {
      id: paperName,
      title: paperName,
      shortTitle: paperName,
      venue: "Indexed Research Paper",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      dotClass: "bg-slate-500",
    }
  );
}
