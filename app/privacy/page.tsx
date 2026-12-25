"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CHUNKS_KEY,
  DOCS_KEY,
  HISTORY_KEY,
} from "../../lib/papertrail";

export default function PrivacyPage() {
  const [message, setMessage] = useState("");

  function deleteArchive() {
    localStorage.removeItem(DOCS_KEY);
    localStorage.removeItem(CHUNKS_KEY);
    localStorage.removeItem(HISTORY_KEY);
    setMessage("Your PaperTrail archive and history were deleted from this browser.");
  }

  return (
    <div className="page-shell">
      <p className="eyebrow">the privacy edit</p>
      <h1 className="serif-title">
        private by design,
        <br />
        <em>honest by default.</em>
      </h1>
      <p className="lead mt-6">
        PaperTrail is designed to minimise storage, but it is not an offline
        AI model. Here is exactly what happens to your documents.
      </p>

      <section className="mt-12 grid gap-5 md:grid-cols-3">
        <article className="folder-card" style={{ backgroundColor: "#f3c6d3" }}>
          <div className="folder-paper">stays here</div>
          <div className="folder-label pt-12">
            <h3>stored locally</h3>
            <p>
              Document metadata, text chunks, embeddings and question history
              are saved in this browser using localStorage.
            </p>
          </div>
        </article>

        <article className="folder-card" style={{ backgroundColor: "#bfd7e8" }}>
          <div className="folder-paper">sent for AI</div>
          <div className="folder-label pt-12">
            <h3>processed by Gemini</h3>
            <p>
              Text chunks are sent to Gemini to create embeddings. Retrieved
              chunks and your question are sent to Gemini to generate answers.
            </p>
          </div>
        </article>

        <article className="folder-card" style={{ backgroundColor: "#b9cabd" }}>
          <div className="folder-paper">not stored</div>
          <div className="folder-label pt-12">
            <h3>no PaperTrail database</h3>
            <p>
              PaperTrail does not upload original files to its own database or
              create user accounts in this version.
            </p>
          </div>
        </article>
      </section>

      <section className="paper-card mt-12 p-6 md:p-10">
        <h2 className="font-serif text-4xl tracking-tight">
          before you upload
        </h2>
        <ul className="mt-5 list-disc space-y-3 pl-6 leading-7 text-[#4d463e]">
          <li>Do not upload passwords, OTPs or payment-card details.</li>
          <li>Remove highly sensitive sections before indexing a document.</li>
          <li>Anyone with access to this browser profile may see the local archive.</li>
          <li>Deleting the archive removes PaperTrail data from this browser.</li>
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className="btn btn-dark" onClick={deleteArchive}>
            delete my archive
          </button>
          <Link href="/library" className="btn btn-pink">
            return to library
          </Link>
        </div>

        {message && (
          <p className="mt-6 border border-[#24211d33] bg-[#f8dce5] px-4 py-3">
            {message}
          </p>
        )}
      </section>

      <section className="mt-14 flex flex-wrap items-end justify-between gap-6">
        <p className="handwritten text-5xl">your archive, your rules.</p>
        <span className="barcode">privacy checked</span>
      </section>
    </div>
  );
}