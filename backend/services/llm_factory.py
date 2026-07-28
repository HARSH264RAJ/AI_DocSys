from langchain_openai import ChatOpenAI
from langchain_ollama import ChatOllama
from langchain_core.language_models.chat_models import BaseChatModel
from ..config import settings

def get_llm() -> BaseChatModel:
    """
    Factory function to return the configured LLM based on environment variables.
    Provides an abstraction layer so the RAG logic doesn't need to know which model is running.
    """
    provider = settings.AI_PROVIDER
    
    if provider == "openai":
        if not settings.OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY is not set in environment variables.")
        
        return ChatOpenAI(
            model=settings.OPENAI_MODEL_NAME,
            temperature=0.0,  # 0 for factual RAG responses
            api_key=settings.OPENAI_API_KEY
        )
        
    elif provider == "ollama":
        return ChatOllama(
            model=settings.OLLAMA_MODEL_NAME,
            base_url=settings.OLLAMA_BASE_URL,
            temperature=0.0
        )
        
    else:
        raise ValueError(f"Unsupported AI_PROVIDER: {provider}. Choose 'openai' or 'ollama'.")
