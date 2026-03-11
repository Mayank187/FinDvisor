from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None


class ChatResponse(BaseModel):
    reply: str
    session_id: str
    suggestions: list[str]


class ChatHistoryResponse(BaseModel):
    session_id: str
    messages: list[dict]
