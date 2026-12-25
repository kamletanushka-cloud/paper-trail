"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  CHUNKS_KEY,
  DOCS_KEY,
  HISTORY_KEY,
  cosineSimilarity,
  loadJson,
  makeId,
  saveJson,
  type PaperChunk,
  type PaperDoc,
  type PaperHistory,
} from "../../lib/papertrail";

type ScoredChunk = PaperChunk & {
  score: number;
};

const SUGGESTIONS = [
  "What is RAG and why do citations matter?",
  "Summarise the brand brief and its deadlines.",
  "What is PaperTrail and how does it protect privacy?",
  "Create three revision questions from my documents.",
];

export default function AskPage() {
  const [docs, setDocs] = useState<PaperDoc[]>([]);
  const [chunks, setChunks] = useState<PaperChunk[]>([]);
  const [history, setHistory] = useState<PaperHistory[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<ScoredChunk[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(function () {
    setDocs(loadJson<PaperDoc[]>(DOCS_KEY, []));
    setChunks(loadJson<PaperChunk[]>(CHUNKS_KEY, []));
    setHistory(loadJson<PaperHistory[]>(HISTORY_KEY, []));
  }, []);

  async function ask(nextQuestion?: string) {
    const finalQuestion = (nextQuestion || question).trim();

    if (!finalQuestion) {
      setStatus("Ask PaperTrail a question first.");
      return;
    }

    if (!chunks.length) {
      setStatus("Your archive is empty. Load documents in the Library first.");
      return;
    }

    setBusy(true);
    setStatus("Following the paper trail...");
    setAnswer("");
    setSources([]);

    try {
      const embedResponse = await fetch("/api/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texts: [finalQuestion],
          taskType: "RETRIEVAL_QUERY",
        }),
      });

      const embedData = await embedResponse.json();

      if (!embedResponse.ok) {
        throw new Error(embedData.error || "Could not embed the question.");
      }

      const queryEmbedding = embedData.embeddings[0] || [];

      const ranked = chunks
        .map(function (chunk) {
          return {
            ...chunk,
            score: cosineSimilarity(queryEmbedding, chunk.embedding),
          };
        })
        .sort(function (a, b) {
          return b.score - a.score;
        })
        .slice(0, 6);

      const askResponse = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: finalQuestion,
          sources: ranked,
        }),
      });

      const askData = await askResponse.json();

      if (!askResponse.ok) {
        throw new Error(askData.error || "Could not generate an answer.");
      }

      setQuestion(finalQuestion);
      setAnswer(askData.answer);
      setSources(ranked);
      setStatus("Answer found. Sources are pinned below.");

      const entry: PaperHistory = {
        id: makeId(),
        question: finalQuestion,
        answer: askData.answer,
        createdAt: new Date().toISOString(),
        sources: ranked.map(function (source) {
          return source.docName + " · Chunk " + (source.index + 1);
        }),
      };

      const nextHistory = [entry, ...history].slice(0, 12);
      setHistory(nextHistory);
      saveJson(HISTORY_KEY, nextHistory);
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  function exportAnswer() {
    if (!answer) return;

    const text = [
      "PaperTrail Answer",
      "",
      "Question: " + question,
      "",
      answer,
      "",
      "Sources:",
      ...sources.map(function (source, index) {
        return (
          index +
          1 +
          ". " +
          source.docName +
          " · Chunk " +
          (source.index + 1) +
          " · Similarity " +
          source.score.toFixed(3)
        );
      }),
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "papertrail-answer.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-shell">
      <p className="eyebrow">the question desk</p>
      <h1 className="serif-title">
        ask the archive.
        <br />
        <em>follow the trail.</em>
      </h1>
      <p className="lead mt-6">
        PaperTrail searches {docs.length} documents and {chunks.length}{" "}
        indexed chunks by meaning, then answers with source cards.
      </p>

      <section className="paper-card mt-10 p-6 md:p-10">
        <label className="font-serif text-3xl tracking-tight">
          dear PaperTrail,
        </label>

        <textarea
          className="textarea mt-4 min-h-36 text-lg"
          value={question}
          onChange={function (event) {
            setQuestion(event.target.value);
          }}
          placeholder="What do my documents say about..."
        />

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-dark"
            disabled={busy}
            onClick={function () {
              ask();
            }}
          >
            {busy ? "following the trail..." : "ask my documents"}
          </button>

          <Link href="/library" className="btn btn-pink">
            add documents
          </Link>

          {answer && (
            <>
              <button
                type="button"
                className="btn"
                onClick={function () {
                  navigator.clipboard.writeText(answer);
                  setStatus("Answer copied.");
                }}
              >
                copy answer
              </button>
              <button type="button" className="btn" onClick={exportAnswer}>
                export answer
              </button>
            </>
          )}
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {SUGGESTIONS.map(function (suggestion) {
            return (
              <button
                key={suggestion}
                type="button"
                className="chip"
                disabled={busy}
                onClick={function () {
                  ask(suggestion);
                }}
              >
                {suggestion}
              </button>
            );
          })}
        </div>

        {status && (
          <p className="mt-6 border border-[#24211d33] bg-[#dbe9f3] px-4 py-3">
            {status}
          </p>
        )}
      </section>

      {answer && (
        <section className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <article className="paper-card p-6 md:p-10">
            <p className="eyebrow">the answer edit</p>
            <h2 className="font-serif text-4xl tracking-tight">{question}</h2>
            <div className="markdown mt-6">
              <ReactMarkdown>{answer}</ReactMarkdown>
            </div>
          </article>

          <div>
            <h2 className="font-serif text-4xl tracking-tight">
              source polaroids
            </h2>
            <div className="mt-6 grid gap-5">
              {sources.map(function (source, index) {
                return (
                  <article
                    key={source.id}
                    className="polaroid"
                    style={{
                      transform:
                        "rotate(" + (index % 2 === 0 ? -1 : 1) + "deg)",
                    }}
                  >
                    <div className="clip" />
                    <p className="text-xs font-bold uppercase tracking-[0.18em]">
                      source {index + 1} · similarity{" "}
                      {source.score.toFixed(3)}
                    </p>
                    <h3 className="mt-2 break-words font-serif text-2xl">
                      {source.docName}
                    </h3>
                    <p className="mt-1 text-sm text-[#6f675d]">
                      Chunk {source.index + 1}
                    </p>
                    <p className="mt-4 line-clamp-6 leading-7 text-[#4d463e]">
                      {source.text}
                    </p>
                    <p className="handwritten mt-4 text-3xl">
                      evidence pinned
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-4xl tracking-tight md:text-6xl">
            previous trails
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {history.map(function (entry) {
              return (
                <button
                  key={entry.id}
                  type="button"
                  className="paper-card p-6 text-left"
                  onClick={function () {
                    setQuestion(entry.question);
                    setAnswer(entry.answer);
                    setSources([]);
                    setStatus("Loaded from your previous trails.");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <p className="text-xs font-bold uppercase tracking-[0.18em]">
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl">{entry.question}</h3>
                  <p className="mt-3 line-clamp-3 leading-7 text-[#6f675d]">
                    {entry.answer}
                  </p>
                  <p className="mt-4 text-sm font-semibold">
                    {entry.sources.join(" · ")}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}