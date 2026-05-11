from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.upload_routes import router as upload_router
from app.routes.chat_routes import router as chat_router
from app.routes.summary_routes import router as summary_router
from app.routes.health_routes import router as health_router
app = FastAPI(title="AI Document Q&A App")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(chat_router)
app.include_router(summary_router)
app.include_router(health_router)

@app.get("/")
def root():
    return {"message": "Backend Running"}