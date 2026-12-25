import Link from "next/link";

const steps = [
  {
    tab: "01 · upload",
    title: "your documents enter the archive",
    text: "PaperTrail reads PDFs and text-based files in the browser. Original files are not stored in a PaperTrail database.",
    color: "#e7dfd2",
  },
  {
    tab: "02 · chunking",
    title: "long documents become searchable pieces",
    text: "Each document is split into overlapping chunks. Overlap preserves ideas that cross paragraph or page boundaries.",
    color: "#f3c6d3",
  },
  {
    tab: "03 · embeddings",
    title: "meaning becomes mathematics",
    text: "Gemini converts every chunk into an embedding: a list of numbers representing semantic meaning rather than exact keywords.",
    color: "#bfd7e8",
  },
  {
    tab: "04 · retrieval",
    title: "your question finds its closest matches",
    text: "The question is embedded too. Cosine similarity ranks the chunks whose meaning is closest to what you asked.",
    color: "#b9cabd",
  },
  {
    tab: "05 · cited answer",
    title: "the answer shows its evidence",
    text: "Gemini receives only the retrieved chunks and writes a grounded answer. Source polaroids show the document, chunk and similarity score.",
    color: "#f4d98c",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="page-shell">
      <p className="eyebrow">behind the folders</p>
      <h1 className="serif-title">
        how PaperTrail
        <br />
        <em>remembers.</em>
      </h1>
      <p className="lead mt-6">
        This is retrieval-augmented generation, translated into an editorial
        archive: upload, chunk, embed, retrieve, answer, cite.
      </p>

      <section className="mt-20">
        {steps.map(function (step, index) {
          return (
            <article
              key={step.tab}
              className="stacked-folder"
              data-tab={step.tab}
              style={{
                backgroundColor: step.color,
                marginTop: index === 0 ? "0" : "-1.2rem",
              }}
            >
              <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:items-center">
                <h2 className="font-serif text-4xl tracking-tight md:text-6xl">
                  {step.title}
                </h2>
                <p className="max-w-2xl text-lg leading-8 text-[#4d463e]">
                  {step.text}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="mt-16 flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="handwritten text-5xl">ready to follow a trail?</p>
          <p className="mt-2 text-[#6f675d]">
            Load the sample archive and ask your first cited question.
          </p>
        </div>
        <Link href="/library" className="btn btn-dark">
          open the library
        </Link>
      </section>
    </div>
  );
}