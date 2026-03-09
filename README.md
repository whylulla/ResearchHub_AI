# ResearchHub AI: Intelligent Research Paper Management 🧠📄

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-f37b60?style=for-the-badge)](https://groq.com/)

An intelligent, agentic AI-powered platform designed to help researchers efficiently discover, organize, and analyze scientific literature. 

## 🚀 Features

* **Efficient Discovery & Management:** Query academic databases and import papers into personal workspaces with a single click.
* **AI-Powered Contextual Analysis:** Chat with your research papers using Groq's Llama 3.3 70B model. Ask complex questions, compare architectures, and synthesize findings across multiple documents using Vector Embeddings.
* **Workspace Collaboration:** Create isolated workspaces for different research projects (e.g., "Deep Learning", "Medical Imaging"). 
* **Secure & Private:** JWT-based authentication ensures your research data and conversation history remain private.

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Tailwind CSS
* **Backend:** FastAPI (Python)
* **AI & LLM:** Groq API (Llama 3.3 70B), LangChain (Agentic Workflow), Vector Database (e.g., ChromaDB/Pinecone)
* **Authentication:** JWT (JSON Web Tokens)

## ⚙️ Quick Start

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/yourusername/researchhub-ai.git
cd researchhub-ai
\`\`\`

### 2. Backend Setup (FastAPI)
\`\`\`bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
\`\`\`
Create a `.env` file in the `backend` directory and add your Groq API key:
\`\`\`env
GROQ_API_KEY=your_api_key_here
SECRET_KEY=your_jwt_secret
\`\`\`
Run the backend:
\`\`\`bash
uvicorn app.main:app --reload
\`\`\`

### 3. Frontend Setup (React + TS)
\`\`\`bash
cd ../frontend
npm install
npm start
\`\`\`
The frontend will run on `http://localhost:3000` and the backend on `http://localhost:8000`.