from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from typing import Dict, Any

from .database import get_chroma_instance
from .llm_factory import get_llm

def ask_question(query: str) -> Dict[str, Any]:
    """
    Executes the RAG pipeline: retrieves relevant chunks and generates an answer using the LLM.
    """
    # 1. Get the abstraction for the LLM (OpenAI or Ollama)
    llm = get_llm()
    
    # 2. Get the vector database retriever
    vector_db = get_chroma_instance()
    retriever = vector_db.as_retriever(search_kwargs={"k": 4})
    
    # 3. Define the prompt
    system_prompt = (
        "You are an intelligent AI assistant for Bharat Coking Coal Limited (BCCL). "
        "Use the following pieces of retrieved context to answer the user's question. "
        "If you don't know the answer or the answer is not in the context, just say that you don't know. "
        "Do not make up answers. Keep the answer concise and professional.\n\n"
        "Context:\n{context}"
    )
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{input}"),
    ])
    
    # 4. We will run the retriever manually to get source documents for citations
    docs = retriever.invoke(query)
    
    # Format documents for the prompt
    context_text = "\n\n".join([doc.page_content for doc in docs])
    
    # 5. Create a simple LCEL chain for generation
    chain = prompt | llm | StrOutputParser()
    
    # 6. Execute chain
    answer = chain.invoke({"context": context_text, "input": query})
    
    # 7. Extract and format sources
    sources = []
    seen = set()
    for doc in docs:
        filename = doc.metadata.get("source", "Unknown")
        page = doc.metadata.get("page", 0)
        source_key = f"{filename}_{page}"
        if source_key not in seen:
            seen.add(source_key)
            sources.append({"file": filename, "page": page})
            
    return {
        "answer": answer,
        "sources": sources
    }
