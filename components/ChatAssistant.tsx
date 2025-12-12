import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { getAssistantResponse } from '../services/geminiService';
import { Button } from './Button';
import { Send, Bot, User as UserIcon, Sparkles, ChevronLeft } from 'lucide-react';

interface ChatAssistantProps {
  onBack?: () => void;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Olá! Eu sou o Amigo TEA. 🧩\n\nEstou aqui para acolher você. Posso ajudar com dicas de rotina, regulação emocional ou apenas conversar. Como você está hoje?'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    const history = messages
        .filter(m => !m.isError)
        .map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
        }));

    const responseText = await getAssistantResponse(history, userMsg.text);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText
    };

    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[650px] bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-spectrum-purple to-spectrum-blue p-4 flex items-center gap-4 text-white">
        {onBack && (
          <button 
            onClick={onBack}
            className="p-1.5 -ml-1 rounded-full hover:bg-white/20 transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white border border-white/30 shadow-inner">
          <Bot size={28} />
        </div>
        <div>
          <h2 className="font-bold text-lg font-display flex items-center gap-2">
            Amigo TEA
            <Sparkles size={16} className="text-spectrum-yellow" />
          </h2>
          <p className="text-sm text-blue-100 opacity-90">Seu assistente de apoio emocional</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-slate-50">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center mt-1 shadow-sm
                ${msg.role === 'user' ? 'bg-slate-200 text-slate-500' : 'bg-spectrum-purple text-white'}`}>
                {msg.role === 'user' ? <UserIcon size={18} /> : <Bot size={18} />}
              </div>
              
              <div 
                className={`p-4 rounded-3xl text-[15px] leading-relaxed whitespace-pre-wrap shadow-sm
                  ${msg.role === 'user' 
                    ? 'bg-white text-slate-700 border border-slate-100 rounded-tr-none' 
                    : 'bg-white text-slate-700 border-l-4 border-l-spectrum-purple border-y border-r border-slate-100 rounded-tl-none'
                  }`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start w-full animate-pulse">
            <div className="flex max-w-[85%] gap-3">
              <div className="w-9 h-9 rounded-full bg-spectrum-purple text-white flex items-center justify-center mt-1">
                <Bot size={18} />
              </div>
              <div className="bg-white border border-slate-100 p-4 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-spectrum-purple/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
                <span className="w-2.5 h-2.5 bg-spectrum-purple/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
                <span className="w-2.5 h-2.5 bg-spectrum-purple/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex gap-3 relative">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite sua mensagem para o Amigo TEA..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-spectrum-purple/30 resize-none h-14 max-h-32 shadow-inner"
          />
          <Button 
            onClick={handleSend} 
            disabled={!inputValue.trim() || isLoading}
            className="h-14 w-14 !px-0 rounded-2xl flex-shrink-0 bg-spectrum-purple hover:bg-purple-600 shadow-md shadow-purple-200"
          >
            <Send size={22} className={inputValue.trim() ? "ml-1" : ""} />
          </Button>
        </div>
        <p className="text-[11px] text-center text-slate-400 mt-3 font-medium">
          O Amigo TEA é uma IA de apoio e não substitui aconselhamento médico profissional.
        </p>
      </div>
    </div>
  );
};