import React, { useState, useEffect, useRef } from 'react';
import { chatApi } from '../api/chatApi';
import { 
  Send, 
  Bot, 
  User, 
  Trash2, 
  AlertTriangle, 
  Sparkles, 
  MessageSquare,
  HelpCircle
} from 'lucide-react';

// Lightweight markdown renderer — handles **bold**, newlines, bullet emojis
const renderMarkdown = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, i) => {
    // Replace **bold** with <strong>
    const parts = line.split(/\*\*(.+?)\*\*/g);
    const rendered = parts.map((part, j) =>
      j % 2 === 1 ? <strong key={j}>{part}</strong> : part
    );
    return (
      <span key={i}>
        {rendered}
        {i < lines.length - 1 && <br />}
      </span>
    );
  });
};

const ChatAssistant = () => {
  const messageEndRef = useRef(null);

  // States
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(true);

  const suggestedQuestions = [
    'What is Glioma?',
    'Tell me about Meningiomas',
    'What are Pituitary Adenomas?',
    'How accurate is the AI model?',
    'What are the treatment options for brain tumors?'
  ];

  // Load chat logs on mount
  useEffect(() => {
    const fetchHistory = async () => {
      setFetchingHistory(true);
      try {
        const history = await chatApi.getHistory();
        setMessages(history);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setFetchingHistory(false);
      }
    };
    fetchHistory();
  }, []);

  // Scroll to bottom whenever messages list expands
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const queryText = textToSend || input;
    if (!queryText.trim() || loading) return;

    // Clear input box
    if (!textToSend) setInput('');

    // Optimistically push user message
    const tempUserMsg = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: queryText,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const response = await chatApi.sendMessage(queryText);
      // Replace or append bot message
      setMessages(prev => [...prev, response]);
    } catch (err) {
      console.error(err);
      const errorMsg = {
        id: `msg-${Date.now()}-err`,
        sender: 'bot',
        text: 'Sorry, I encountered an issue accessing my neural query node. Please verify your connection to the Flask backend.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear your conversation logs?')) return;
    try {
      const initialChat = await chatApi.clearHistory();
      setMessages(initialChat);
    } catch (err) {
      console.error(err);
    }
  };

  const formatTimestamp = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)] min-h-[500px]">
      
      {/* Left Column (1/3): Preset prompts & disclaimer */}
      <div className="space-y-6 flex flex-col justify-between h-full bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
        <div className="space-y-5">
          <div className="flex items-center space-x-2">
            <div className="bg-medical-50 p-2 rounded-lg text-medical-600 border border-medical-100 flex items-center justify-center">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <h3 className="text-sm font-bold text-slate-805 uppercase tracking-wider">AI Radiologist Assistant</h3>
          </div>
          
          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
            This AI-powered assistant is pre-indexed with clinical insights regarding Glioma, Meningioma, Pituitary Adenoma, and deep learning classification metrics.
          </p>

          {/* Quick Prompts list */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
              <HelpCircle className="w-4 h-4 mr-1 text-slate-400 flex-shrink-0" />
              Suggested Queries
            </h4>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  disabled={loading}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-350 disabled:opacity-50 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl text-left transition w-full block truncate"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Medical disclaimer notice */}
        <div className="bg-amber-50 border border-amber-150 rounded-xl p-3.5 flex items-start space-x-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-800 leading-normal font-semibold">
            <strong>Clinical Notice:</strong> Assistant outputs are for educational research support. Any diagnosis of glioma, meningioma, or adenoma should be coordinated with an MRI imaging board.
          </p>
        </div>

      </div>

      {/* Right Columns (2/3): Conversational Chat Area */}
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm overflow-hidden h-full">
        
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-150 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-medical-600 animate-pulse" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-none">Diagnostic Chat Log</h3>
              <span className="text-[10px] text-slate-400 font-bold uppercase mt-1 block">Active Session</span>
            </div>
          </div>
          <button
            onClick={handleClear}
            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-lg transition"
            title="Clear Chat Logs"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Scrollable Messages Pane */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {fetchingHistory ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs font-medium space-y-2">
              <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-medical-600 animate-spin"></div>
              <span>Fetching secure chat logs...</span>
            </div>
          ) : (
            messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div key={msg.id} className={`flex space-x-3 max-w-[85%] ${isBot ? '' : 'ml-auto flex-row-reverse space-x-reverse'}`}>
                  {/* Icon Capsule */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isBot ? 'bg-medical-50 border border-medical-100 text-medical-600' : 'bg-slate-100 border border-slate-200 text-slate-650'
                  }`}>
                    {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  
                  {/* Message Bubble */}
                  <div className="space-y-1">
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                      isBot 
                        ? 'bg-slate-50 border border-slate-150 text-slate-800 rounded-tl-none font-medium' 
                        : 'bg-medical-600 text-white rounded-tr-none font-semibold'
                    }`}>
                      {isBot ? renderMarkdown(msg.text) : msg.text}
                    </div>
                    {/* Time */}
                    <span className={`text-[10px] text-slate-400 font-bold block ${isBot ? 'text-left' : 'text-right'}`}>
                      {formatTimestamp(msg.timestamp)}
                    </span>
                  </div>
                </div>
              );
            })
          )}

          {/* Typing Indicator */}
          {loading && (
            <div className="flex space-x-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-medical-50 border border-medical-100 text-medical-600 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 border border-slate-150 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"></span>
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </div>
            </div>
          )}

          {/* Scroll Target */}
          <div ref={messageEndRef} />
        </div>

        {/* Message Input Bar */}
        <div className="p-4 border-t border-slate-150 bg-slate-50/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask me a question about brain scans or models..."
              className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent text-sm font-semibold disabled:opacity-60 transition"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-medical-600 hover:bg-medical-700 text-white p-3 rounded-xl disabled:opacity-50 disabled:hover:bg-medical-600 shadow-sm transition flex-shrink-0"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};

export default ChatAssistant;
