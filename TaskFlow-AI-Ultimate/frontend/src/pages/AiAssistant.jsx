import React, { useState, useEffect, useRef } from 'react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import { 
  BrainCircuit, 
  Send, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Terminal
} from 'lucide-react';

const AiAssistant = () => {
  const { token } = useTasks();
  const { user } = useAuth();
  
  // Chat list state
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Greetings Agent. I am your TaskFlow AI Neural Node. Ask me to recommend next steps, review your workload, or explain productivity strategies.`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Recommendations state
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  const chatEndRef = useRef(null);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load recommendations
  const loadSuggestions = async () => {
    if (!token) return;
    setSuggestionsLoading(true);
    try {
      const res = await fetch('/api/ai/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSuggestionsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadSuggestions();
    }
  }, [token]);

  // Submit chatbot message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage = {
      sender: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMessage.text })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: data.reply,
          timestamp: new Date()
        }]);
      } else {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: 'Error contacting AI neural module. Re-establishing link...',
          timestamp: new Date()
        }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[80vh] font-sans">
      
      {/* Col 1 & 2: Chat panel window */}
      <section className="lg:col-span-2 flex flex-col glass-panel rounded-2xl border overflow-hidden bg-white dark:bg-slate-900">
        
        {/* Chat Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20">
          <BrainCircuit className="h-5 w-5 text-cyan-400 fill-cyan-400/20 animate-pulse-slow" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              TaskFlow AI Chatbot Node
            </h3>
            <span className="text-[9px] text-emerald-400 font-mono">LINK STABLE // ONLINE</span>
          </div>
        </div>

        {/* Message logs view */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {messages.map((m, idx) => (
            <div 
              key={idx} 
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[75%] rounded-2xl p-3 border leading-relaxed shadow-sm ${
                m.sender === 'user'
                  ? 'bg-blue-600 border-blue-500 text-white rounded-tr-none'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-tl-none cyber:border-cyan-400/25 cyber:bg-purple-950/25'
              }`}>
                <p>{m.text}</p>
                <span className="block text-[8px] text-right mt-1.5 opacity-60">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl p-3 bg-slate-50 dark:bg-slate-800 border dark:border-slate-800 text-slate-400 rounded-tl-none font-mono text-[10px] animate-pulse">
                THINKING... SYNCING COGNITIVE NODES...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Message input form */}
        <form onSubmit={handleSendMessage} className="flex gap-2 p-3 border-t dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AI: 'What should I do next?' or 'How do I start Pomodoro?'..."
            className="flex-1 rounded-xl border bg-transparent px-3 py-2 text-xs outline-none dark:border-slate-800 focus:border-cyan-400 text-slate-850 dark:text-slate-100"
            disabled={chatLoading}
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="rounded-xl bg-blue-600 px-4 py-2 hover:opacity-90 disabled:opacity-50 text-white cyber:bg-gradient-to-r cyber:from-cyan-500 cyber:to-pink-500"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </section>

      {/* Col 3: AI Suggestions / Insights panel */}
      <section className="flex flex-col gap-6">
        
        <div className="glass-panel p-4 rounded-xl flex flex-col bg-white dark:bg-slate-900 border">
          
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
            AI Workload Insights
          </h3>

          {suggestionsLoading ? (
            <div className="py-10 text-center text-xs font-mono animate-pulse text-purple-400">
              ANALYZING WORKFLOWS MATRIX...
            </div>
          ) : suggestions.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No warnings active. Safe work threshold maintained.</p>
          ) : (
            <div className="space-y-3">
              {suggestions.map((s, idx) => {
                let colorClass = 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20';
                let Icon = Info;
                
                if (s.type === 'danger') {
                  colorClass = 'text-rose-500 bg-rose-500/10 border-rose-500/20';
                  Icon = AlertTriangle;
                } else if (s.type === 'warning') {
                  colorClass = 'text-amber-500 bg-amber-500/10 border-amber-500/20';
                  Icon = AlertTriangle;
                } else if (s.type === 'success') {
                  colorClass = 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
                  Icon = CheckCircle2;
                }

                return (
                  <div key={idx} className={`p-3 rounded-lg border text-[11px] flex gap-2 ${colorClass}`}>
                    <Icon className="h-4 w-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{s.text}</p>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* AI productivity suggestions macros */}
        <div className="glass-panel p-4 rounded-xl bg-white dark:bg-slate-900 border space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Terminal className="h-4 w-4 text-pink-400" /> Commands Cheat Sheet
          </h4>
          <div className="text-[10px] space-y-2 leading-relaxed text-slate-500 font-mono">
            <p><span className="text-blue-500">"hello"</span> - initiates conversational companion link.</p>
            <p><span className="text-blue-500">"work on next"</span> - analyzes priorities and suggests task targets.</p>
            <p><span className="text-blue-500">"pomodoro"</span> - guidelines for focus block operations.</p>
            <p><span className="text-blue-500">"gamification"</span> - details XP progression leveling rules.</p>
          </div>
        </div>

      </section>

    </div>
  );
};

export default AiAssistant;
