import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f7f1e7",
};

export const metadata: Metadata = {
  title: "PaperTrail — Ask Your Documents. Follow the Trail.",
  description:
    "PaperTrail is a private-by-design AI document brain. Upload documents, ask questions, and follow cited answers back to their sources.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="top-strip">
          <span>private-by-design document intelligence</span>
          <span className="hidden sm:inline">est. 2026 · indore</span>
        </div>

        <header className="site-header">
          <Link href="/" className="brand">
            papertrail
          </Link>

          <nav className="main-nav" aria-label="Main navigation">
            <Link href="/library">library</Link>
            <Link href="/ask">ask</Link>
            <Link href="/how-it-works">how it works</Link>
            <Link href="/privacy">privacy</Link>
          </nav>

          <Link href="/ask" className="header-button">
            ask your files
          </Link>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div>
            <p className="footer-script">PaperTrail</p>
            <p>Ask your documents. Follow the trail.</p>
          </div>

          <div className="footer-links">
            <Link href="/library">Library</Link>
            <Link href="/ask">Ask</Link>
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/privacy">Privacy</Link>
          </div>

          <p className="footer-credit">
            Built by Tanushka Kamle · Next.js · TypeScript · Gemini AI
          </p>
        </footer>
      </body>
    </html>
  );
}