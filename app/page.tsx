import Link from "next/link";

const folders = [
  {
    title: "the library edit",
    text: "Upload PDFs, notes, briefs and research. Every document becomes a colourful folder in your private archive.",
    note: "tucked inside",
    color: "#f3c6d3",
    href: "/library",
  },
  {
    title: "the question edit",
    text: "Ask in normal language. PaperTrail searches by meaning, not just exact keywords.",
    note: "ask anything",
    color: "#bfd7e8",
    href: "/ask",
  },
  {
    title: "the source edit",
    text: "Every answer comes with polaroid source cards so you can follow the trail back to the evidence.",
    note: "proof included",
    color: "#b9cabd",
    href: "/ask",
  },
];

export default function HomePage() {
  return (
    <div className="page-shell">
      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div>
          <p className="eyebrow">document intelligence for beautiful archives</p>
          <h1 className="serif-title">
            your files,
            <br />
            <em>finally fluent.</em>
          </h1>
          <p className="lead mt-6">
            Upload your documents, ask questions, and receive answers with
            citations. PaperTrail turns scattered PDFs and notes into a private
            archive you can actually talk to.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/library" className="btn btn-dark">
              open your library
            </Link>
            <Link href="/ask" className="btn btn-pink">
              ask a question
            </Link>
          </div>
        </div>

        <div className="polaroid mx-auto w-full max-w-sm rotate-2">
          <div className="clip" />
          <div className="flex min-h-72 items-end bg-[#2b2926] p-6 text-[#f7f1e7]">
            <div>
              <p className="handwritten text-4xl">dear brain,</p>
              <p className="mt-3 font-serif text-3xl leading-tight">
                where did I save that?
              </p>
            </div>
          </div>
          <p className="handwritten mt-4 text-center text-3xl">
            found it. cited it.
          </p>
        </div>
      </section>

      <section className="py-10 text-center">
        <p className="chrome-script">PaperTrail</p>
        <p className="mx-auto mt-2 max-w-xl text-sm uppercase tracking-[0.22em] text-[#6f675d]">
          ask your documents · follow the trail
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {folders.map(function (folder) {
          return (
            <Link
              key={folder.title}
              href={folder.href}
              className="folder-card"
              style={{ backgroundColor: folder.color }}
            >
              <div className="folder-paper">{folder.note}</div>
              <div className="folder-label pt-10">
                <h3>{folder.title}</h3>
                <p>{folder.text}</p>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="mt-16 grid overflow-hidden border border-[#24211d33] bg-[#24211d] text-[#fffaf1] lg:grid-cols-[1.2fr_0.8fr]">
        <div className="p-8 md:p-12">
          <p className="text-5xl font-bold uppercase leading-none tracking-tight md:text-7xl">
            answers with
            <br />
            a paper trail
          </p>
        </div>
        <div className="grid content-center gap-4 p-8 md:p-12">
          <p className="font-serif text-2xl">
            chunking · embeddings · semantic search · citations
          </p>
          <p className="leading-7 text-white/80">
            Built with retrieval-augmented generation, so answers are grounded
            in your documents instead of guessed from the internet.
          </p>
          <div>
            <Link href="/how-it-works" className="btn btn-pink">
              see how it works
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-14 flex flex-wrap items-end justify-between gap-6 rounded-3xl bg-[#fffaf1] p-6 text-[#24211d] md:p-10">
        <div>
          <p className="eyebrow">private by design</p>
          <h2 className="font-serif text-4xl tracking-tight md:text-6xl">
            your archive stays yours.
          </h2>
        </div>
        <span className="barcode">papertrail archive</span>
      </section>
    </div>
  );
}