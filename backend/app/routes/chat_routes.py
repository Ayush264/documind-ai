from fastapi import APIRouter
from pydantic import BaseModel

from app.services.llm_service import ask_llm
from app.routes.upload_routes import DOCUMENT_STORE

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

class ChatRequest(BaseModel):
    question: str

@router.post("/")
def chat(data: ChatRequest):

    context = "\n".join(
        DOCUMENT_STORE[:10]
    )

    answer = ask_llm(
        context,
        data.question
    )

    return {
        "answer": answer
    }