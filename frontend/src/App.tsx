import React, { useState, useEffect } from 'react';
import { sendChatMessage, getWorkspaces, createWorkspace, searchPapers, addPaperToWorkspace } from './services/api';
import { BookOpen, Send, Loader2, Folder, LayoutDashboard, Search, Plus, PlusCircle, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'search'>('chat');
  
  // Workspace State
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('');
  const [newWsName, setNewWsName] = useState('');

  // Chat State
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: 'Hello! Select a workspace and ask me questions about the papers inside it.' }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Load Workspaces on startup
  useEffect(() => {
    loadWorkspaces();
  }, []);

  const loadWorkspaces = async () => {
    const data = await getWorkspaces();
    setWorkspaces(data);
    if (data.length > 0 && !activeWorkspaceId) {
      setActiveWorkspaceId(data[0].id);
    }
  };

  const handleCreateWorkspace = async () => {
    if (!newWsName.trim()) return;
    await createWorkspace(newWsName);
    setNewWsName('');
    loadWorkspaces();
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const results = await searchPapers(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  };

  const handleAddPaper = async (paper: any) => {
    if (!activeWorkspaceId) return alert("Select a workspace first!");
    await addPaperToWorkspace(activeWorkspaceId, paper);
    loadWorkspaces(); // Refresh the sidebar data
    alert(`Added "${paper.title}" to workspace!`);
  };

  const handleSendChat = async () => {
    if (!input.trim() || !activeWorkspaceId) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsChatLoading(true);

    const aiResponse = await sendChatMessage(userMsg, activeWorkspaceId);
    
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    setIsChatLoading(false);
  };

  const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId);

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <BookOpen size={24} className="text-blue-400" /> ResearchHub
          </h1>
        </div>
        
        <div className="px-4 mb-4">
          <button onClick={() => setActiveTab('chat')} className={`w-full flex items-center gap-3 p-3 rounded transition ${activeTab === 'chat' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>
            <LayoutDashboard size={20} /> Chat Workspace
          </button>
          <button onClick={() => setActiveTab('search')} className={`w-full flex items-center gap-3 p-3 mt-2 rounded transition ${activeTab === 'search' ? 'bg-blue-600' : 'hover:bg-slate-800'}`}>
            <Search size={20} /> Find Papers
          </button>
        </div>

        <div className="flex-1 px-4 overflow-y-auto">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 mt-4">Your Workspaces</h3>
          
          <div className="space-y-1 mb-4">
            {workspaces.map(ws => (
              <button 
                key={ws.id} 
                onClick={() => setActiveWorkspaceId(ws.id)}
                className={`w-full flex items-center gap-3 p-2 rounded text-sm text-left transition ${activeWorkspaceId === ws.id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                <Folder size={16} /> <span className="truncate">{ws.name}</span>
              </button>
            ))}
          </div>

          <div className="flex gap-2 mt-4">
            <input 
              type="text" 
              value={newWsName}
              onChange={(e) => setNewWsName(e.target.value)}
              placeholder="New workspace..."
              className="w-full bg-slate-800 text-sm text-white rounded px-3 py-2 border-none focus:ring-1 focus:ring-blue-500"
            />
            <button onClick={handleCreateWorkspace} className="bg-slate-700 p-2 rounded hover:bg-slate-600">
              <Plus size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="bg-white border-b px-8 py-4 flex justify-between items-center shadow-sm z-10">
          <h2 className="text-xl font-semibold text-gray-800">
            {activeTab === 'search' ? 'Discover Research Papers' : (activeWorkspace?.name || 'Select a Workspace')}
          </h2>
          <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold tracking-wide flex items-center gap-2">
            <CheckCircle2 size={14} /> Agent Ready
          </div>
        </header>

        {/* --- VIEW: SEARCH PAPERS --- */}
        {activeTab === 'search' && (
          <div className="flex-1 overflow-y-auto bg-slate-50 p-8">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-3 mb-8">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search ArXiv for papers (e.g., 'quantum computing', 'neural networks')..." 
                  className="flex-1 border border-slate-300 rounded-lg px-5 py-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                />
                <button 
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium"
                >
                  {isSearching ? <Loader2 className="animate-spin" /> : <Search />} Search
                </button>
              </div>

              <div className="space-y-4">
                {searchResults.map((paper, idx) => (
                  <div key={idx} className="bg-white p-6 border rounded-xl shadow-sm hover:shadow-md transition">
                    <h3 className="text-xl font-bold text-slate-800 mb-2">{paper.title}</h3>
                    <p className="text-sm text-blue-600 font-medium mb-3">{paper.authors}</p>
                    <p className="text-slate-600 text-sm line-clamp-3 mb-4">{paper.abstract}</p>
                    
                    <div className="flex items-center gap-3">
                      <select 
                        className="border rounded px-3 py-2 text-sm bg-slate-50"
                        onChange={(e) => setActiveWorkspaceId(e.target.value)}
                        value={activeWorkspaceId}
                      >
                        {workspaces.map(ws => <option key={ws.id} value={ws.id}>Save to: {ws.name}</option>)}
                      </select>
                      <button 
                        onClick={() => handleAddPaper(paper)}
                        className="bg-slate-900 text-white px-4 py-2 rounded text-sm hover:bg-slate-800 flex items-center gap-2"
                      >
                        <PlusCircle size={16} /> Add to Workspace
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW: CHAT WORKSPACE --- */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex overflow-hidden">
            {/* Saved Papers Sidebar */}
            <div className="w-80 border-r bg-white flex flex-col">
              <div className="p-4 border-b bg-slate-50">
                <h3 className="font-semibold text-slate-700">Papers in Context</h3>
                <p className="text-xs text-slate-500">The AI will read these to answer you.</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeWorkspace?.papers?.length === 0 ? (
                  <div className="text-center p-6 text-slate-400 text-sm border-2 border-dashed rounded-lg">
                    No papers here yet. Go to Find Papers to add some!
                  </div>
                ) : (
                  activeWorkspace?.papers?.map((p: any, i: number) => (
                    <div key={i} className="p-3 border rounded-lg bg-slate-50 border-slate-200">
                      <h4 className="font-semibold text-slate-800 text-sm line-clamp-2">{p.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 truncate">{p.authors}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
              <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-2xl p-4 rounded-xl shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 p-4 rounded-xl rounded-bl-none shadow-sm flex items-center gap-3 text-slate-500">
                      <Loader2 className="animate-spin" size={18} /> Reading workspace papers...
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-white border-t">
                <div className="flex gap-2 max-w-4xl mx-auto">
                  <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    placeholder={`Ask about the papers in ${activeWorkspace?.name || 'this workspace'}...`} 
                    className="flex-1 border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button 
                    onClick={handleSendChat}
                    disabled={isChatLoading || !activeWorkspaceId}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
                  >
                    <Send size={18} /> Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
