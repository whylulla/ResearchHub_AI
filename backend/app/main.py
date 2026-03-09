from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

app = FastAPI(title="ResearchHub AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key and api_key != "your_actual_groq_api_key_here" else None

# --- IN-MEMORY DATABASE ---
# For this MVP, we store data in memory. (In the future, you'd use PostgreSQL/SQL)
workspaces_db = {
    "ws-1": {"id": "ws-1", "name": "Deep Learning", "papers": []}
}

# --- DATA MODELS ---
class WorkspaceCreate(BaseModel):
    name: str

class PaperItem(BaseModel):
    id: str
    title: str
    authors: str
    abstract: str

class AddPaperRequest(BaseModel):
    workspace_id: str
    paper: PaperItem

class ChatRequest(BaseModel):
    query: str
    workspace_id: str

# --- ENDPOINTS ---

@app.get("/api/workspaces")
def get_workspaces():
    return list(workspaces_db.values())

@app.post("/api/workspaces")
def create_workspace(req: WorkspaceCreate):
    new_id = f"ws-{len(workspaces_db) + 1}"
    workspaces_db[new_id] = {"id": new_id, "name": req.name, "papers": []}
    return workspaces_db[new_id]

@app.get("/api/search")
def search_arxiv(q: str):
    """Fetches real research papers from the ArXiv API."""
    try:
        # Format the query for the URL
        safe_query = urllib.parse.quote(q)
        url = f"http://export.arxiv.org/api/query?search_query=all:{safe_query}&start=0&max_results=5"
        
        response = urllib.request.urlopen(url)
        xml_data = response.read()
        root = ET.fromstring(xml_data)
        
        papers = []
        # XML namespace for ArXiv
        ns = {'arxiv': 'http://www.w3.org/2005/Atom'}
        for entry in root.findall('arxiv:entry', ns):
            title = entry.find('arxiv:title', ns).text.strip().replace('\n', ' ')
            abstract = entry.find('arxiv:summary', ns).text.strip().replace('\n', ' ')
            id_url = entry.find('arxiv:id', ns).text
            authors = ", ".join([author.find('arxiv:name', ns).text for author in entry.findall('arxiv:author', ns)])
            
            papers.append({
                "id": id_url.split('/')[-1],
                "title": title,
                "authors": authors,
                "abstract": abstract
            })
        return papers
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/workspaces/add-paper")
def add_paper_to_workspace(req: AddPaperRequest):
    if req.workspace_id not in workspaces_db:
        raise HTTPException(status_code=404, detail="Workspace not found")
    
    # Avoid duplicates
    existing_ids = [p["id"] for p in workspaces_db[req.workspace_id]["papers"]]
    if req.paper.id not in existing_ids:
        workspaces_db[req.workspace_id]["papers"].append(req.paper.model_dump())
        
    return workspaces_db[req.workspace_id]

@app.post("/api/chat")
async def chat_with_agent(request: ChatRequest):
    if not client:
         return {"response": "Backend is connected! Add your real Groq API key to .env to chat."}
    
    workspace = workspaces_db.get(request.workspace_id)
    if not workspace:
        return {"response": "Please select a valid workspace first."}

    # Build the context from the saved papers!
    context_text = ""
    for idx, paper in enumerate(workspace["papers"]):
        context_text += f"\n--- Paper {idx+1}: {paper['title']} ---\nAbstract: {paper['abstract']}\n"

    if not context_text:
        context_text = "There are no papers in this workspace yet. Tell the user to search and add some."

    try:
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": f"You are ResearchHub AI. Answer the user's question using ONLY the information from these papers saved in their workspace: {context_text}"},
                {"role": "user", "content": request.query}
            ],
            temperature=0.3,
            max_tokens=1024,
        )
        return {"response": completion.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))