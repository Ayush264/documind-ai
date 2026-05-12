from fastapi import APIRouter, UploadFile, File
import os
import uuid
import fitz  # PyMuPDF

from app.services.vector_service import add_documents

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

UPLOAD_DIR = "uploaded_docs"

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True
)

uploaded_files = []


def extract_text_from_pdf(file_path):

    doc = fitz.open(file_path)

    text = ""

    for page in doc:
        text += page.get_text()

    return text


def split_text(text, chunk_size=700, overlap=120):

    chunks = []

    start = 0

    while start < len(text):

        end = start + chunk_size

        chunk = text[start:end]

        chunks.append(chunk)

        start += chunk_size - overlap

    return chunks


@router.post("/")
async def upload_file(file: UploadFile = File(...)):

    file_id = str(uuid.uuid4())

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    # Save PDF
    with open(file_path, "wb") as f:

        content = await file.read()

        f.write(content)

    # Extract text from PDF
    text = extract_text_from_pdf(
        file_path
    )

    # Split into chunks
    chunks = split_text(
        text
    )

    # Store in FAISS
    add_documents(
        chunks
    )

    file_data = {
        "file_id": file_id,
        "filename": file.filename,
        "uploaded_at": "now",
        "chunks": len(chunks)
    }

    uploaded_files.append(
        file_data
    )

    return file_data


@router.get("/files")
def list_files():

    return uploaded_files


@router.delete("/files/{file_id}")
def delete_file(file_id: str):

    global uploaded_files

    uploaded_files = [
        f for f in uploaded_files
        if f["file_id"] != file_id
    ]

    return {
        "message": "File deleted"
    }