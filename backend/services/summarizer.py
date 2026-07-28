from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from .database import get_chroma_instance
from .llm_factory import get_llm

def generate_summary(filename: str) -> str:
    """
    Generates a concise bullet-point summary of a specific document.
    """
    # 1. Retrieve chunks belonging to this document from the vector DB
    vector_db = get_chroma_instance()
    
    retriever = vector_db.as_retriever(
        search_kwargs={
            "k": 10,  # Grab up to 10 chunks from the document to summarize
            "filter": {"source": filename}
        }
    )
    
    docs = retriever.invoke("summarize the main points")
    
    if not docs:
        return "No content found for this document to summarize."

    # Format context
    context_text = "\n\n".join([doc.page_content for doc in docs])

    # 2. Get LLM
    llm = get_llm()
    
    # 3. Create prompt
    system_prompt = (
        "You are an expert technical summarizer. "
        "Summarize the following document context concisely. "
        "Your response MUST be formatted strictly with the following bullet points:\n\n"
        "• Purpose\n"
        "• Key Topics\n"
        "• Important Guidelines\n"
        "• Conclusion\n\n"
        "Context:\n{context}"
    )
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "Summarize this document."),
    ])
    
    # 4. Create and invoke pure LCEL chain
    chain = prompt | llm | StrOutputParser()
    summary = chain.invoke({"context": context_text})
    
    return summary
