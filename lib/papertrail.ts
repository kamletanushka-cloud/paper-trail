export type PaperDoc = {
  id: string;
  name: string;
  kind: string;
  size: number;
  words: number;
  chunkCount: number;
  color: string;
  createdAt: string;
};

export type PaperChunk = {
  id: string;
  docId: string;
  docName: string;
  index: number;
  text: string;
  embedding: number[];
};

export type PaperHistory = {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
  sources: string[];
};

export const DOCS_KEY = "papertrail-docs";
export const CHUNKS_KEY = "papertrail-chunks";
export const HISTORY_KEY = "papertrail-history";

export const FOLDER_COLORS = [
  "#f3c6d3",
  "#bfd7e8",
  "#b9cabd",
  "#f4d98c",
  "#f6c39a",
  "#d8c7ec",
];

export function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function chunkText(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  const chunks: string[] = [];
  const size = 950;
  const overlap = 150;
  let start = 0;

  while (start < clean.length && chunks.length < 120) {
    const end = Math.min(start + size, clean.length);
    chunks.push(clean.slice(start, end));
    if (end === clean.length) break;
    start = end - overlap;
  }

  return chunks.filter(function (chunk) {
    return chunk.trim().length > 40;
  });
}

export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let aLength = 0;
  let bLength = 0;
  const length = Math.min(a.length, b.length);

  for (let i = 0; i < length; i++) {
    dot += a[i] * b[i];
    aLength += a[i] * a[i];
    bLength += b[i] * b[i];
  }

  if (!aLength || !bLength) return 0;
  return dot / (Math.sqrt(aLength) * Math.sqrt(bLength));
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export const SAMPLE_DOCS = [
  {
    name: "AI Study Notes.txt",
    text: [
      "Retrieval Augmented Generation, or RAG, combines document retrieval with a language model. First, documents are split into chunks. Each chunk is converted into an embedding, which is a numerical representation of meaning. When a user asks a question, the question is embedded and compared with document chunks using cosine similarity. The most relevant chunks are then given to the language model so the answer is grounded in source material.",
      "Chunk size matters. Very small chunks may lose context, while very large chunks may include irrelevant information. A common starting point is 500 to 1000 characters with some overlap between neighbouring chunks. Overlap helps preserve ideas that cross chunk boundaries.",
      "Citations improve trust. A RAG system should show which document and chunk supported each answer. If the retrieved documents do not contain the answer, the system should say so instead of inventing information.",
    ].join(" "),
  },
  {
    name: "Brand Brief.txt",
    text: [
      "The campaign is for a skincare brand launching a vitamin C serum for young professionals in India. The tone should feel premium, honest and educational rather than salesy. The hero message is brighter skin without a complicated routine. Deliverables include three short videos, five stories and one carousel. The first draft is due on Friday, and final approval is expected by Monday evening.",
      "The brand wants close-up texture shots, a morning routine sequence and a before-and-after style demonstration without making medical claims. Captions should avoid promising permanent results. The approved call to action is shop the morning edit.",
    ].join(" "),
  },
  {
    name: "Project Plan.txt",
    text: [
      "PaperTrail is a private-by-design document intelligence project built with Next.js, TypeScript, Tailwind CSS and Gemini AI. Users upload documents, the browser extracts text, chunks are embedded, and questions are answered with citations. The document index is stored locally in the browser. The project demonstrates RAG, semantic search, document processing and privacy-conscious product design.",
      "The launch checklist includes testing PDF upload, checking mobile layout, writing the README, adding screenshots, deploying on Vercel and verifying one real question with citations. Future improvements include DOCX support, cloud sync with user accounts, document collections and shareable answer pages.",
    ].join(" "),
  },
];