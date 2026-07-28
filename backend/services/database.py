import os
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from typing import List
from ..config import settings
from .embeddings import get_embedding_function

def get_chroma_instance() -> Chroma:
    """
    Returns an instance of ChromaDB connected to the persistent storage.
    """
    return Chroma(
        persist_directory=settings.CHROMA_DB_DIR,
        embedding_function=get_embedding_function()
    )

def add_documents_to_db(chunks: List[Document]):
    """
    Adds a list of Document chunks to the ChromaDB vector store.
    """
    vector_db = get_chroma_instance()
    vector_db.add_documents(chunks)
    vector_db.persist()

def delete_document_from_db(filename: str) -> bool:
    """
    Deletes all chunks associated with a specific filename from ChromaDB.
    """
    vector_db = get_chroma_instance()
    
    # We must retrieve the internal IDs of the documents that match the metadata source
    collection = vector_db.get()
    ids_to_delete = []
    
    if collection and "metadatas" in collection:
        for idx, metadata in enumerate(collection["metadatas"]):
            if metadata.get("source") == filename:
                ids_to_delete.append(collection["ids"][idx])
                
    if ids_to_delete:
        vector_db.delete(ids=ids_to_delete)
        vector_db.persist()
        return True
    
    return False

def get_all_uploaded_documents() -> List[str]:
    """
    Returns a unique list of filenames currently stored in the DB.
    """
    vector_db = get_chroma_instance()
    collection = vector_db.get()
    
    filenames = set()
    if collection and "metadatas" in collection:
        for metadata in collection["metadatas"]:
            if metadata and "source" in metadata:
                filenames.add(metadata["source"])
                
    return list(filenames)
