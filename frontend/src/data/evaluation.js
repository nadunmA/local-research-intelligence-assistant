export const CORPUS_STATS = {
  papers: 5,
  pages: 88,
  chunks: 278,
  questionsTotal: 35,
  answerableQuestions: 30,
  unanswerableQuestions: 5,
};

export const PIPELINE_STACK = [
  { label: "Lexical Retrieval", value: "BM25 (rank-bm25)" },
  { label: "Dense Embeddings", value: "all-MiniLM-L6-v2" },
  { label: "Vector Store", value: "ChromaDB (local persistent)" },
  { label: "Fusion Method", value: "Reciprocal Rank Fusion (RRF, k=60)" },
  { label: "Local LLM", value: "llama3.2:3b via Ollama (temp=0.0)" },
];

export const EVALUATION_ITERATIONS = [
  {
    version: "v1 Baseline",
    notes: "top_k=5, strict YES/NO prompt, default temperature",
    accuracy: 42.86,
    precision: 100.0,
    recall: 33.33,
    f1: 50.0,
    specificity: 100.0,
    fn: 20,
    fp: 0,
    current: false,
  },
  {
    version: "v2",
    notes: "temperature=0, top_k=8, larger RRF pool, Reason/Verdict parser",
    accuracy: 77.14,
    precision: 100.0,
    recall: 73.33,
    f1: 84.62,
    specificity: 100.0,
    fn: 8,
    fp: 0,
    current: false,
  },
  {
    version: "v3 Current",
    notes: "Balanced multi-part sufficiency rules",
    accuracy: 94.29,
    precision: 100.0,
    recall: 93.33,
    f1: 96.55,
    specificity: 100.0,
    fn: 2,
    fp: 0,
    current: true,
  },
];

export const CONFUSION_MATRIX_V3 = {
  tp: 28,
  tn: 5,
  fp: 0,
  fn: 2,
};

export const PER_PAPER_RESULTS_V3 = [
  {
    id: "2506.08311v3",
    label: "APR Agents Traceability",
    correct: 5,
    total: 6,
    note: "1 miss (q006)",
  },
  {
    id: "2512.08706v1",
    label: "RESTifAI",
    correct: 6,
    total: 6,
    note: "All verified",
  },
  {
    id: "jcp-06-00153",
    label: "LLM Vulnerability Patching",
    correct: 6,
    total: 6,
    note: "All verified",
  },
  {
    id: "LIPIcs.ESEM.2026.20",
    label: "FDRRestTest",
    correct: 6,
    total: 6,
    note: "All verified",
  },
  {
    id: "s11334-026-00657-1",
    label: "Railway Log RCA",
    correct: 5,
    total: 6,
    note: "1 miss (q029)",
  },
  {
    id: "unanswerable",
    label: "Unanswerable Rejection (q031–q035)",
    correct: 5,
    total: 5,
    note: "0 hallucinations",
  },
];

export const ERROR_ANALYSIS = [
  {
    questionId: "q006",
    paperId: "2506.08311v3",
    type: "Retrieval Miss (Safely Refused)",
    summary:
      "Repeated running-header title on odd pages of 2506.08311v3 pulled earlier/reference pages into top-8, leaving expected pages 16–18 out of context. The verifier correctly refused rather than hallucinating.",
  },
  {
    questionId: "q029",
    paperId: "s11334-026-00657-1",
    type: "3B Multi-Chunk Reasoning Miss",
    summary:
      "All expected pages (11–13) were retrieved, but two-column Springer PDF text interleaving mixed table and prose blocks, making cross-chunk reasoning difficult for the 3B model.",
  },
];
