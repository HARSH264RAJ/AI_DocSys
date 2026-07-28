from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.documents import Document
from typing import List

# Initialize the embedding model (runs locally on CPU/GPU)
# using sentence-transformers 'all-MiniLM-L6-v2' as requested
embedding_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

def get_text_chunks(documents: List[Document]) -> List[Document]:
    """
    Splits a list of documents into smaller chunks to fit the LLM context window.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", " ", ""]
    )
    chunks = text_splitter.split_documents(documents)
    return chunks

def get_embedding_function():
    """
    Returns the HuggingFace embeddings function used for both indexing and retrieval.
    """
    return embedding_model
