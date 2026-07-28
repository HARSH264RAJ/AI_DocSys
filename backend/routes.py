from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import os
import shutil

from .models import ChatRequest, ChatResponse, SummaryRequest, SummaryResponse, DocumentResponse, GenericMessageResponse
from .config import settings
from .services.pdf_loader import extract_text_from_pdf
from .services.embeddings import get_text_chunks
from .services.database import add_documents_to_db, get_all_uploaded_documents, delete_document_from_db
from .services.rag import ask_question
from .services.summarizer import generate_summary

router = APIRouter()

@router.post("/upload", response_model=GenericMessageResponse)
async def upload_document(file: UploadFile = File(...)):
    """Uploads a PDF, processes it, and stores it in the Vector DB."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    file_location = os.path.join(settings.UPLOAD_DIR, file.filename)
    
    # Save file to disk
    try:
        with open(file_location, "wb+") as file_object:
            shutil.copyfileobj(file.file, file_object)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    try:
        # 1. Extract text and pages
        documents = extract_text_from_pdf(file_location, file.filename)
        if not documents:
            raise HTTPException(status_code=400, detail="No readable text found in the PDF.")
            
        # 2. Chunk the documents
        chunks = get_text_chunks(documents)
        
        # 3. Add to ChromaDB
        add_documents_to_db(chunks)
        
    except Exception as e:
        # Cleanup if processing fails
        if os.path.exists(file_location):
            os.remove(file_location)
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")

    return {"status": "success", "message": f"Document '{file.filename}' processed successfully."}

@router.post("/chat", response_model=ChatResponse)
async def chat_with_documents(request: ChatRequest):
    """Query the RAG pipeline."""
    try:
        response_data = ask_question(request.query)
        return response_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/documents", response_model=List[DocumentResponse])
async def get_uploaded_documents():
    """List all uploaded and processed documents."""
    try:
        filenames = get_all_uploaded_documents()
        return [{"id": name, "filename": name} for name in filenames]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/documents/{filename}", response_model=GenericMessageResponse)
async def delete_document(filename: str):
    """Delete a document from the system and Vector DB."""
    try:
        # Delete from DB
        success = delete_document_from_db(filename)
        
        # Delete from disk
        file_location = os.path.join(settings.UPLOAD_DIR, filename)
        if os.path.exists(file_location):
            os.remove(file_location)
            
        if success:
            return {"status": "success", "message": f"Document '{filename}' deleted."}
        else:
            return {"status": "warning", "message": f"Document '{filename}' not found in database, but removed from disk if it existed."}
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/summary", response_model=SummaryResponse)
async def summarize_document(request: SummaryRequest):
    """Generate a summary of a specific document."""
    try:
        summary_text = generate_summary(request.filename)
        return {"summary": summary_text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
