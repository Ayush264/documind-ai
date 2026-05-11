from fastapi import APIRouter, UploadFile, File
import shutil
import os

from app.config import UPLOAD_DIR
from app.services.pdf_service import extract_pdf_text
from app.utils.chunking_utils import chunk_text

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

DOCUMENT_STORE = []

@router.post("/")
async def upload_file(file: UploadFile = File(...)):

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    extracted_text = ""

    if file.filename.endswith(".pdf"):
        extracted_text = extract_pdf_text(file_path)

    chunks = chunk_text(extracted_text)

    DOCUMENT_STORE.extend(chunks)

    return {
        "filename": file.filename,
        "chunks_created": len(chunks)
    }