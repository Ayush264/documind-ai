import faiss
import numpy as np

from sentence_transformers import SentenceTransformer

embedding_model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)

dimension = 384

index = faiss.IndexFlatL2(
    dimension
)

document_chunks = []


def add_documents(chunks):

    global document_chunks
    global index

    if not chunks:
        return

    embeddings = embedding_model.encode(
        chunks
    )

    embeddings = np.array(
        embeddings
    ).astype("float32")

    index.add(
        embeddings
    )

    document_chunks.extend(
        chunks
    )

    print("\n===== STORED CHUNKS =====")

    for i, chunk in enumerate(chunks):
        print(f"\nChunk {i+1}:")
        print(chunk[:300])

    print("\nTotal Chunks Stored:", len(document_chunks))


def search_documents(query, top_k=5):

    global index
    global document_chunks

    if len(document_chunks) == 0:
        return []

    query_embedding = embedding_model.encode(
        [query]
    )

    query_embedding = np.array(
        query_embedding
    ).astype("float32")

    distances, indices = index.search(
        query_embedding,
        top_k
    )

    results = []

    print("\n===== RETRIEVED CHUNKS =====")

    for idx in indices[0]:

        if idx == -1:
            continue

        if idx >= len(document_chunks):
            continue

        chunk = document_chunks[idx]

        print("\nRetrieved:")
        print(chunk[:300])

        results.append(chunk)

    return results