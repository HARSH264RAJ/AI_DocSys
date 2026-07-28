import fitz  # PyMuPDF
from langchain_core.documents import Document
from typing import List

def extract_text_from_pdf(file_path: str, filename: str) -> List[Document]:
    """
    Extracts text from a PDF file using PyMuPDF and returns a list of LangChain Documents.
    Each document represents a page with metadata.
    """
    documents = []
    try:
        doc = fitz.open(file_path)
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            text = page.get_text("text")
            
            # Only add pages that actually contain text
            if text.strip():
                # LangChain Document object
                doc_obj = Document(
                    page_content=text,
                    metadata={"source": filename, "page": page_num + 1}
                )
                documents.append(doc_obj)
        doc.close()
    except Exception as e:
        print(f"Error reading PDF {filename}: {e}")
    
    return documents
