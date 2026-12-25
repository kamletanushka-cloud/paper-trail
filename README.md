# 📁 PaperTrail — Ask Your Documents. Follow the Trail.

## 🌐 Live Demo

[Open PaperTrail](https://paper-trail-three-plum.vercel.app)

PaperTrail is a private-by-design AI document brain. Upload PDFs, notes, briefs and research, ask questions in normal language, and receive answers grounded in your documents with visible source citations.

Instead of a plain chatbot interface, PaperTrail presents documents as an editorial archive of colourful folders, polaroid source cards, paper clips, barcode stickers and stacked folder tabs.

## ✨ Features

- Upload PDF, TXT, Markdown, CSV and JSON documents
- Extract PDF text directly in the browser
- Split documents into overlapping searchable chunks
- Create semantic embeddings with Google Gemini
- Search documents by meaning using cosine similarity
- Ask questions across the full archive
- Receive markdown answers grounded in retrieved sources
- View source polaroids with document name, chunk number and similarity score
- Load a sample archive for an instant demo
- Save document index and question history locally in the browser
- Copy or export answers with their sources
- Delete individual documents or the complete archive
- Five editorial pages: Home, Library, Ask, How It Works and Privacy
- Responsive pastel folder interface inspired by fashion-editorial design

## 🧠 How It Works

PaperTrail uses Retrieval-Augmented Generation, also called RAG:

1. The browser reads the uploaded document.
2. The text is split into overlapping chunks.
3. Gemini converts each chunk into an embedding.
4. The document index is saved locally in the browser.
5. A user question is converted into an embedding.
6. Cosine similarity finds the most relevant chunks.
7. Gemini answers using only those retrieved chunks.
8. PaperTrail displays the answer with source citations.

## 🛠️ Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Google Gemini embeddings
- Google Gemini language model
- PDF.js
- React Markdown
- Browser localStorage
- Vercel

## 📸 Screenshots

![PaperTrail screenshot 1](screenshots/p1.png)

![PaperTrail screenshot 2](screenshots/p2.png)

![PaperTrail screenshot 3](screenshots/p3.png)

![PaperTrail screenshot 4](screenshots/p4.png)

![PaperTrail screenshot 5](screenshots/p5.png)

![PaperTrail screenshot 6](screenshots/p6.png)

![PaperTrail screenshot 7](screenshots/p7.png)

![PaperTrail screenshot 8](screenshots/p8.png)

![PaperTrail screenshot 9](screenshots/p9.png)

## ▶️ Run Locally

Install dependencies:

    npm install

Create a file named .env.local in the project root and add your Gemini API key:

    GEMINI_API_KEY=your_gemini_api_key_here

Start the development server:

    npm run dev

Open the local address shown in the terminal.

## 🔐 Privacy Note

PaperTrail does not store original files in its own database. Document metadata, text chunks, embeddings and question history are saved locally in the browser.

Text chunks are sent to Google Gemini to create embeddings. Retrieved chunks and the user question are sent to Gemini to generate answers. PaperTrail is therefore private-by-design, but not completely offline.

Do not upload passwords, OTPs, payment-card details or highly sensitive documents.

## 🚀 Future Improvements

- Retrieval evaluation with Hit@5 and MRR
- Reranking retrieved chunks before answering
- DOCX support
- Document collections
- User accounts and optional cloud sync
- Shareable cited-answer pages
- Larger document support with a vector database

## 👩‍💻 Built By

Built by Tanushka Kamle, an aspiring AI engineer and creative technologist from Indore, India.
