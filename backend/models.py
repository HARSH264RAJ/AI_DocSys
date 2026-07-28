from pydantic import BaseModel
from typing import List, Optional

class ChatRequest(BaseModel):
    query: str

class SourceMetadata(BaseModel):
    file: str
    page: int

class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceMetadata]

class SummaryRequest(BaseModel):
    filename: str

class SummaryResponse(BaseModel):
    summary: str

class DocumentResponse(BaseModel):
    id: str
    filename: str

class GenericMessageResponse(BaseModel):
    status: str
    message: str
