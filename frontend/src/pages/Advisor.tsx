import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { advisorApi } from '@/api/client';
import { Send, Bot, User, AlertTriangle } from 'lucide-react';
import type { ChatMessage } from '@/types';

export default function Advisor() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [suggestions, setSuggestions] = useState<string[]>([
    "How much did I spend this month?",
    "What's my savings rate?",
    "Am I on track for my goals?",
    "Which category is my biggest expense?",
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resp = await advisorApi.chat(text, sessionId);
      setSessionId(resp.session_id);
      setMessages(prev => [...prev, { role: 'assistant', content: resp.reply }]);
      if (resp.suggestions?.length) setSuggestions(resp.suggestions);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not process your request. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Disclaimer */}
      <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-lg mb-4 shrink-0">
        <AlertTriangle size={14} className="text-amber-400 shrink-0" />
        <p className="text-[11px] text-amber-300">AI provides guidance based on your financial data. This is not certified financial advice.</p>
      </div>

      {/* Chat area */}
      <Card className="flex-1 flex flex-col min-h-0 !p-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50">
              <Bot size={40} className="text-indigo-400" />
              <div className="text-center">
                <p className="text-sm font-medium text-zinc-400">Ask your financial advisor</p>
                <p className="text-xs text-zinc-600 mt-1">Questions about your spending, savings, goals, investments, and more</p>
              </div>
              <div className="flex flex-wrap gap-2 max-w-md justify-center mt-2">
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => sendMessage(s)} className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-full text-xs text-zinc-400 hover:text-zinc-200 transition-colors">{s}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${msg.role === 'user' ? 'bg-zinc-800' : 'bg-indigo-600/20'}`}>
                {msg.role === 'user' ? <User size={14} className="text-zinc-400" /> : <Bot size={14} className="text-indigo-400" />}
              </div>
              <div className={`max-w-[70%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-600/20 flex items-center justify-center"><Bot size={14} className="text-indigo-400" /></div>
              <div className="bg-zinc-800 px-4 py-2.5 rounded-xl"><span className="inline-block w-1.5 h-4 bg-indigo-400 animate-pulse rounded-sm" /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions after response */}
        {messages.length > 0 && !loading && suggestions.length > 0 && (
          <div className="px-4 pb-2 flex gap-2 flex-wrap">
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => sendMessage(s)} className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-full text-xs text-zinc-500 hover:text-zinc-300 transition-colors">{s}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="border-t border-zinc-800 p-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage(input)}
              placeholder="Ask about your finances..."
              className="flex-1 px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:border-indigo-500 outline-none"
              disabled={loading}
            />
            <Button onClick={() => sendMessage(input)} disabled={!input.trim() || loading}>
              <Send size={16} />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
