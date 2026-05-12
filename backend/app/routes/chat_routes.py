from fastapi import APIRouter
from pydantic import BaseModel

from app.services.llm_service import ask_llm
from app.services.vector_service import search_documents

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

class ChatRequest(BaseModel):
    question: str


@router.post("/")
def chat(data: ChatRequest):

    relevant_chunks = search_documents(
        data.question
    )

    print("\n===== RETRIEVED CHUNKS =====")

    for chunk in relevant_chunks:
        print(chunk[:300])
        print("\n-------------------\n")

    context = "\n".join(
        relevant_chunks
    )

    answer = ask_llm(
        context,
        data.question
    )

    return {
        "answer": answer
    }