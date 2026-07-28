import React, { useState, useEffect, useRef } from 'react';
import { api } from './api';
import './index.css';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'summary'
  const [selectedDocForSummary, setSelectedDocForSummary] = useState(null);
  const [summary, setSummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchDocuments = async () => {
    try {
      const docs = await api.getDocuments();
      setDocuments(docs);
      if (docs.length > 0 && !selectedDocForSummary) {
        setSelectedDocForSummary(docs[0].filename);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      await api.uploadDocument(file);
      await fetchDocuments();
      setFile(null);
      alert('Document uploaded and processed successfully.');
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm(`Are you sure you want to delete ${filename}?`)) return;
    try {
      await api.deleteDocument(filename);
      await fetchDocuments();
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleChat = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    const userMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setLoadingChat(true);
    
    try {
      const response = await api.chat(userMessage.content);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.answer,
        sources: response.sources
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'system',
        content: `Error: ${err.message}`
      }]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleGetSummary = async () => {
    if (!selectedDocForSummary) return;
    setLoadingSummary(true);
    setSummary('');
    try {
      const response = await api.getSummary(selectedDocForSummary);
      setSummary(response.summary);
    } catch (err) {
      setSummary(`Error generating summary: ${err.message}`);
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    const content = messages.map(m => {
      let text = `[${m.role.toUpperCase()}]\n${m.content}\n`;
      if (m.sources && m.sources.length > 0) {
        text += `Sources: ${m.sources.map(s => `${s.file} (Page ${s.page})`).join(', ')}\n`;
      }
      return text;
    }).join('\n------------------------\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chat_history.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSummary = () => {
    if (!summary) return;
    const content = `Summary for ${selectedDocForSummary}\n\n${summary}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary_${selectedDocForSummary}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-4 bg-slate-800">
          <h1 className="text-xl font-bold tracking-tight">BCCL Doc AI</h1>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto">
          <h2 className="text-xs uppercase text-slate-400 font-semibold mb-3">Upload Document</h2>
          <form onSubmit={handleUpload} className="mb-6">
            <input 
              type="file" 
              accept=".pdf" 
              onChange={e => setFile(e.target.files[0])}
              className="text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 w-full mb-2 cursor-pointer"
            />
            <button 
              type="submit" 
              disabled={!file || uploading}
              className="w-full bg-slate-700 hover:bg-slate-600 text-white text-sm py-2 rounded transition disabled:opacity-50"
            >
              {uploading ? 'Processing...' : 'Upload & Index'}
            </button>
          </form>

          <h2 className="text-xs uppercase text-slate-400 font-semibold mb-3">Uploaded Documents ({documents.length})</h2>
          <ul className="space-y-2 text-sm">
            {documents.length === 0 && <li className="text-slate-500 italic">No documents uploaded yet.</li>}
            {documents.map(doc => (
              <li key={doc.id} className="flex justify-between items-center p-2 hover:bg-slate-800 rounded group">
                <span className="truncate pr-2" title={doc.filename}>{doc.filename}</span>
                <button 
                  onClick={() => handleDelete(doc.filename)}
                  className="text-red-400 opacity-0 group-hover:opacity-100 transition px-2 hover:text-red-300"
                  title="Delete"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <div className="bg-white border-b px-6 py-3 flex justify-between items-center">
          <div className="flex space-x-6">
            <button 
              className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'chat' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('chat')}
            >
              Chat Interface
            </button>
            <button 
              className={`pb-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'summary' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('summary')}
            >
              Document Summary
            </button>
          </div>
          <div>
            {activeTab === 'chat' && messages.length > 0 && (
              <button onClick={handleExportChat} className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded transition shadow-sm font-medium flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                Export Chat
              </button>
            )}
            {activeTab === 'summary' && summary && (
              <button onClick={handleExportSummary} className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded transition shadow-sm font-medium flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                Export Summary
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Area */}
        {activeTab === 'chat' ? (
          <div className="flex-1 flex flex-col bg-gray-50 overflow-hidden relative">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                  <div className="text-4xl mb-3">🤖</div>
                  <p className="text-lg font-medium text-gray-600">Ask a question about your documents</p>
                  <p className="text-sm">e.g. "What are the safety protocols for underground mining?"</p>
                </div>
              )}
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-3xl rounded-xl px-5 py-4 shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : msg.role === 'system' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-white border border-gray-200'}`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500">
                        <span className="font-semibold text-gray-600 block mb-1">Sources:</span>
                        <ul className="space-y-1">
                          {msg.sources.map((s, i) => (
                            <li key={i}>📄 {s.file} (Page {s.page})</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loadingChat && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-sm text-gray-500 flex space-x-2 items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 bg-white border-t">
              <form onSubmit={handleChat} className="max-w-4xl mx-auto relative">
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Ask a question..."
                  className="w-full pl-4 pr-12 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
                  disabled={loadingChat}
                />
                <button 
                  type="submit"
                  disabled={!query.trim() || loadingChat}
                  className="absolute right-2 top-2 p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md disabled:opacity-50 transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </button>
              </form>
              <div className="text-center mt-2 text-xs text-gray-400">AI responses can make mistakes. Verify important information using the cited sources.</div>
            </div>
          </div>
        ) : (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Document Summary</h2>
                  <p className="text-sm text-gray-500 mt-1">Generate a quick executive summary of a specific document.</p>
                </div>
                <div className="flex space-x-3 items-center">
                  <select 
                    value={selectedDocForSummary || ''} 
                    onChange={e => setSelectedDocForSummary(e.target.value)}
                    className="border border-gray-300 rounded px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="" disabled>Select a document</option>
                    {documents.map(doc => (
                      <option key={doc.id} value={doc.filename}>{doc.filename}</option>
                    ))}
                  </select>
                  <button 
                    onClick={handleGetSummary}
                    disabled={!selectedDocForSummary || loadingSummary}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium disabled:opacity-50 transition shadow-sm"
                  >
                    {loadingSummary ? 'Generating...' : 'Generate'}
                  </button>
                </div>
              </div>
              <div className="p-8">
                {loadingSummary ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500 space-y-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p>Reading document and generating summary...</p>
                  </div>
                ) : summary ? (
                  <div className="prose prose-blue max-w-none text-gray-700">
                    {/* Render newlines as breaks since it's a simple text block */}
                    {summary.split('\n').map((line, i) => (
                      <p key={i} className="mb-2">{line}</p>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    <p>Select a document and click generate to view its summary.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
