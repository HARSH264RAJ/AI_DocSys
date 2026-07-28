# AI-Powered Document Intelligence System (RAG)

This repository contains the complete source code for the **AI-Powered Document Intelligence System**, built as part of a B.Tech vocational training project at Bharat Coking Coal Limited (BCCL).

This project implements a **Retrieval-Augmented Generation (RAG)** pipeline to allow users to upload PDF documents, generate summaries, and interactively ask questions about the document's content.

---

## 🚀 Features

- **Document Upload**: Upload PDF files (Safety Manuals, HR Policies, SOPs).
- **Text Extraction & Chunking**: Uses `PyMuPDF` for fast extraction and LangChain for semantic chunking.
- **Vector Embeddings**: Uses `SentenceTransformers` (`all-MiniLM-L6-v2`) to convert text into numerical vectors.
- **Vector Database**: Uses `ChromaDB` for fast, local semantic search.
- **Intelligent Q&A**: Asks questions in natural language and receives context-aware answers.
- **Source Citation**: Every AI answer cites the source document and page number.
- **Document Summarization**: Automatically generates concise bullet-point executive summaries.
- **LLM Abstraction**: Supports both **OpenAI** (cloud) and **Ollama** (local/offline) via simple configuration.

---

## 🧑‍💼 Quick Start Guide for HR / Evaluators

If you are reviewing this project and simply want to see it run locally without dealing with code, follow these easy steps:

1. **Ensure Prerequisites are Installed**:
   - Install **Python** (version 3.11 or later)
   - Install **Node.js** (version 18 or later)
   - Install **Ollama** from `https://ollama.com/download` (since this project uses a 100% free, offline AI model).
2. **Download AI Model (One-Time Setup)**:
   - Open Command Prompt or PowerShell and run: `ollama run qwen2.5-coder:1.5b`. 
   - Wait for it to download. Once it says `>>>`, type `/bye` and press enter.
3. **Run the Project**:
   - Double-click the **`start_project.bat`** file located in this folder.
   - This script will automatically start the backend AI engine, start the web interface, and open the application in your default web browser.
   - *Note: Two black terminal windows will open and remain in the background. Keep them open while testing the application.*

---

## 📂 Folder Structure

```text
ai_doc_intelligence/
│
├── backend/
│   ├── app.py                 # FastAPI application entry point
│   ├── config.py              # Environment variable configurations
│   ├── models.py              # Pydantic schemas for API
│   ├── routes.py              # API Endpoints
│   └── services/
│       ├── database.py        # ChromaDB operations
│       ├── embeddings.py      # Sentence Transformers and Chunking logic
│       ├── llm_factory.py     # Abstraction layer for OpenAI / Ollama
│       ├── pdf_loader.py      # PyMuPDF extraction
│       ├── rag.py             # RAG chain for answering questions
│       └── summarizer.py      # Document summarization logic
│
├── frontend/                  # React + Vite Application
│   ├── src/
│   │   ├── api.js             # API client functions
│   │   ├── App.jsx            # Main UI Component
│   │   ├── index.css          # Tailwind CSS styles
│   │   └── main.jsx           # React entry point
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── chroma_db/                 # Persistent storage for Vector Embeddings (Auto-generated)
├── uploads/                   # Temporary storage for uploaded PDFs (Auto-generated)
├── .env.example               # Example environment variables
├── requirements.txt           # Python dependencies
└── README.md                  # This file
```

---

## ⚙️ Installation & Setup

### 1. Prerequisites
- **Python 3.11+**
- **Node.js 18+**

### 2. Backend Setup
1. Open a terminal and navigate to the project root (`ai_doc_intelligence`).
2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure Environment Variables:
   - Copy `.env.example` to `.env` in the root folder.
   - To use OpenAI, set `AI_PROVIDER=openai` and add your `OPENAI_API_KEY`.
   - To use local models, set `AI_PROVIDER=ollama` and ensure Ollama is running.

5. Start the FastAPI server:
   ```bash
   uvicorn backend.app:app --reload
   ```
   *The API will run at `http://localhost:8000`. Swagger documentation is at `http://localhost:8000/docs`.*

### 3. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node modules:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The React app will run at `http://localhost:5173`.*

---

## 📡 API Endpoints

- `POST /api/upload` - Uploads a PDF file, chunks it, and stores embeddings in ChromaDB.
- `GET /api/documents` - Retrieves a list of all processed documents.
- `DELETE /api/documents/{filename}` - Deletes a document and its embeddings.
- `POST /api/chat` - Submits a natural language query and returns an AI-generated answer with source citations.
- `POST /api/summary` - Generates a bullet-point summary for a specified document.

---

## 🔮 Future Improvements
- **Multimodal Support**: Extracting data from tables and images within the PDFs.
- **Authentication (RBAC)**: Ensuring employees only access documents they are permitted to see.
- **OCR Integration**: Supporting scanned PDFs that lack embedded text.


