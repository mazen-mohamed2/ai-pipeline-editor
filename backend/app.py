from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time

app = FastAPI(title="AI Pipeline API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "AI Pipeline API is running",
        "version": "1.0.0",
        "endpoints": ["/api/nodes"]
    }

@app.get("/api/nodes")
def nodes():
    time.sleep(1)
    
    return [
        {"id": "source", "name": "Data Source"},
        {"id": "transform", "name": "Transformer"},
        {"id": "model", "name": "Model"},
        {"id": "sink", "name": "Sink"}
    ]

@app.get("/health")
def health():
    return {"status": "healthy"}