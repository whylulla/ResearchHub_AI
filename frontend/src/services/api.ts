import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export const getWorkspaces = async () => {
    const res = await axios.get(`${API_URL}/workspaces`);
    return res.data;
};

export const createWorkspace = async (name: string) => {
    const res = await axios.post(`${API_URL}/workspaces`, { name });
    return res.data;
};

export const searchPapers = async (query: string) => {
    const res = await axios.get(`${API_URL}/search?q=${query}`);
    return res.data;
};

export const addPaperToWorkspace = async (workspaceId: string, paper: any) => {
    const res = await axios.post(`${API_URL}/workspaces/add-paper`, {
        workspace_id: workspaceId,
        paper: paper
    });
    return res.data;
};

export const sendChatMessage = async (query: string, workspaceId: string) => {
    try {
        const response = await axios.post(`${API_URL}/chat`, {
            query: query,
            workspace_id: workspaceId
        });
        return response.data.response;
    } catch (error) {
        console.error("API Error:", error);
        return "Sorry, I couldn't connect to the AI model.";
    }
};
