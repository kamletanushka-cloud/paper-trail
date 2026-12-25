"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CHUNKS_KEY,
  DOCS_KEY,
  FOLDER_COLORS,
  SAMPLE_DOCS,
  chunkText,
  formatBytes,
  loadJson,
  makeId,
  saveJson,
  type PaperChunk,
  type PaperDoc,
} from "../../lib/papertrail";

async function embedTexts(texts: string[]) {
  const all: number[][] = [];

  for (let i = 0; i < texts.length; i += 20) {
    const batch = texts.slice(i, i + 20);
    const response = await fetch("/api/embed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        texts: batch,
        taskType: "RETRIEVAL_DOCUMENT",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Embedding failed.");
    }

    all.push(...data.embeddings);
  }

  return all;
}

async function readFileText(file: File) {
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".pdf")) {
    const pdfjs: any = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url
    ).toString();

    const data = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: data }).promise;
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map(function (item: any) {
          return typeof item.str === "string" ? item.str : "";
        })
        .join(" ");
      pages.push(pageText);
    }

    return pages.join("\n");
  }

  return file.text();
}

export default function LibraryPage() {
  const [docs, setDocs] = useState<PaperDoc[]>([]);
  const [chunks, setChunks] = useState<PaperChunk[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(function () {
    setDocs(loadJson<PaperDoc[]>(DOCS_KEY, []));
    setChunks(loadJson<PaperChunk[]>(CHUNKS_KEY, []));
  }, []);

  function persist(nextDocs: PaperDoc[], nextChunks: PaperChunk[]) {
    setDocs(nextDocs);
    setChunks(nextChunks);
    saveJson(DOCS_KEY, nextDocs);
    saveJson(CHUNKS_KEY, nextChunks);
  }

  async function addDocument(name: string, text: string, size: number) {
    const pieces = chunkText(text);

    if (!pieces.length) {
      throw new Error(name + " did not contain readable text.");
    }

    const embeddings = await embedTexts(pieces);
    const docId = makeId();

    const doc: PaperDoc = {
      id: docId,
      name: name,
      kind: name.split(".").pop()?.toUpperCase() || "FILE",
      size: size,
      words: text.trim().split(/\s+/).filter(Boolean).length,
      chunkCount: pieces.length,
      color: FOLDER_COLORS[docs.length % FOLDER_COLORS.length],
      createdAt: new Date().toISOString(),
    };

    const newChunks: PaperChunk[] = pieces.map(function (piece, index) {
      return {
        id: makeId(),
        docId: docId,
        docName: name,
        index: index,
        text: piece,
        embedding: embeddings[index] || [],
      };
    });

    return { doc: doc, chunks: newChunks };
  }

  async function handleFiles(files: FileList | null) {
    if (!files || !files.length) return;

    setBusy(true);
    setStatus("Reading your documents and building the archive...");

    try {
      let nextDocs = [...docs];
      let nextChunks = [...chunks];

      for (const file of Array.from(files).slice(0, 6)) {
        if (file.size > 8 * 1024 * 1024) {
          throw new Error(file.name + " is larger than 8 MB.");
        }

        const text = await readFileText(file);
        const result = await addDocument(file.name, text, file.size);
        nextDocs = [result.doc, ...nextDocs];
        nextChunks = [...result.chunks, ...nextChunks];
      }

      persist(nextDocs, nextChunks);
      setStatus("Your archive is ready. Ask it anything.");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong while reading that file."
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadSamples() {
    setBusy(true);
    setStatus("Tucking sample documents into your archive...");

    try {
      let nextDocs = [...docs];
      let nextChunks = [...chunks];

      for (const sample of SAMPLE_DOCS) {
        if (nextDocs.some((doc) => doc.name === sample.name)) continue;
        const result = await addDocument(
          sample.name,
          sample.text,
          sample.text.length
        );
        nextDocs = [result.doc, ...nextDocs];
        nextChunks = [...result.chunks, ...nextChunks];
      }

      persist(nextDocs, nextChunks);
      setStatus("Sample archive ready. Try asking about RAG or the brand brief.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Could not load samples."
      );
    } finally {
      setBusy(false);
    }
  }

  function deleteDoc(docId: string) {
    persist(
      docs.filter((doc) => doc.id !== docId),
      chunks.filter((chunk) => chunk.docId !== docId)
    );
    setStatus("Document removed from this browser.");
  }

  function deleteEverything() {
    persist([], []);
    setStatus("Your PaperTrail archive has been deleted from this browser.");
  }

  return (
    <div className="page-shell">
      <p className="eyebrow">the library edit</p>
      <h1 className="serif-title">
        tucked inside
        <br />
        <em>your archive.</em>
      </h1>
      <p className="lead mt-6">
        Upload PDFs, text, Markdown, CSV or JSON. PaperTrail reads them in
        your browser, creates a semantic index, and keeps that index locally.
      </p>

      <section className="paper-card mt-10 p-6 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div>
            <h2 className="font-serif text-4xl tracking-tight">
              add to the archive
            </h2>
            <p className="mt-3 leading-7 text-[#6f675d]">
              Maximum 6 files at a time, 8 MB each. Do not upload passwords,
              OTPs, card details or documents you are not comfortable sending
              in chunks to Gemini for embeddings.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <label className="btn btn-dark cursor-pointer">
                choose documents
                <input
                  type="file"
                  multiple
                  accept=".pdf,.txt,.md,.csv,.json"
                  className="hidden"
                  disabled={busy}
                  onChange={function (event) {
                    handleFiles(event.target.files);
                    event.target.value = "";
                  }}
                />
              </label>

              <button
                type="button"
                className="btn btn-pink"
                disabled={busy}
                onClick={loadSamples}
              >
                load sample archive
              </button>

              <Link href="/ask" className="btn">
                go to ask desk
              </Link>
            </div>
          </div>

          <div className="polaroid rotate-2">
            <div className="clip" />
            <div className="bg-[#bfd7e8] p-6">
              <p className="handwritten text-4xl">currently tucked away</p>
              <p className="mt-4 font-serif text-6xl">{docs.length}</p>
              <p className="mt-1 uppercase tracking-[0.18em]">
                documents · {chunks.length} chunks
              </p>
            </div>
            <p className="handwritten mt-4 text-center text-3xl">
              beautiful and searchable
            </p>
          </div>
        </div>

        {status && (
          <p className="mt-6 border border-[#24211d33] bg-[#f8dce5] px-4 py-3">
            {status}
          </p>
        )}
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-4xl tracking-tight md:text-6xl">
            your folders
          </h2>
          {docs.length > 0 && (
            <button type="button" className="btn" onClick={deleteEverything}>
              delete entire archive
            </button>
          )}
        </div>

        {docs.length === 0 ? (
          <div className="paper-card mt-6 p-10 text-center">
            <p className="handwritten text-4xl">nothing tucked here yet</p>
            <p className="mx-auto mt-3 max-w-xl leading-7 text-[#6f675d]">
              Load the sample archive for an instant demo, or upload your own
              notes, briefs, research and PDFs.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {docs.map(function (doc) {
              return (
                <article
                  key={doc.id}
                  className="folder-card"
                  style={{ backgroundColor: doc.color }}
                >
                  <div className="folder-paper">
                    {doc.chunkCount} chunks
                    <br />
                    ready to ask
                  </div>

                  <div className="folder-label pt-12">
                    <p className="text-xs font-bold uppercase tracking-[0.18em]">
                      {doc.kind} · {formatBytes(doc.size)}
                    </p>
                    <h3 className="mt-2 break-words">{doc.name}</h3>
                    <p>
                      {doc.words.toLocaleString()} words ·{" "}
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn absolute bottom-4 left-4"
                    onClick={function () {
                      deleteDoc(doc.id);
                    }}
                  >
                    remove
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}