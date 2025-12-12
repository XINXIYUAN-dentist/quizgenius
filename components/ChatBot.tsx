import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, X, Loader2, Sparkles } from 'lucide-react';
import { ChatMessage, Sender, Flashcard } from '../types';
import { createChatSession, sendMessageToGemini } from '../services/geminiService';
import { Chat } from "@google/genai";

interface ChatBotProps {
  currentCard?: Flashcard;
  isOpen: boolean;
  onClose: () => void;
}

const ChatBot: React.FC<ChatBotProps> = ({ currentCard, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: Sender.AI,
      text: "Hi! I'm your AI tutor powered by Gemini. I can help you understand your flashcards, give examples, or quiz you. How can I help?",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevCardIdRef = useRef<string | undefined>(undefined);

  // Initialize or Reset Chat Session
  useEffect(() => {
    // We recreate the session if the session doesn't exist.
    // In a more complex app, we might feed the new card context into the existing history silently,
    // but here we'll just ensure the system instruction is fresh if we restart.
    // Actually, preserving history is better for chat continuity.
    // We will just inform the AI of the context switch if the card changes.
    
    if (!chatSession) {
        const session = createChatSession(currentCard);
        setChatSession(session);
    } else if (currentCard?.id !== prevCardIdRef.current) {
         // Context switch notification to AI (invisible to user mainly, or system message)
         // We won't display this to keep UI clean, but we send it.
         if (currentCard) {
             sendMessageToGemini(chatSession, `[System Update] User is now studying card: Term="${currentCard.term}", Definition="${currentCard.definition}".`, () => {});
         }
    }
    prevCardIdRef.current = currentCard?.id;
  }, [currentCard, chatSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: Sender.User,
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const aiMsgId = crypto.randomUUID();
    // Optimistic UI for AI message start
    setMessages(prev => [...prev, {
        id: aiMsgId,
        sender: Sender.AI,
        text: '', // Start empty for streaming
        timestamp: Date.now()
    }]);

    try {
      await sendMessageToGemini(chatSession, userMsg.text, (streamedText) => {
          setMessages(prev => prev.map(msg => 
            msg.id === aiMsgId ? { ...msg, text: streamedText } : msg
          ));
      });
    } catch (error) {
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId ? { ...msg, text: "Sorry, I encountered an error connecting to Gemini.", isError: true } : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    // Optional: auto send? Let's just fill input for now or invoke send
    // Let's invoke send for smoother UX
    setTimeout(() => {
        // This is a bit hacky to trigger the state update properly
        // In a real app we'd refactor handleSend to take an argument
    }, 0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl border-l border-gray-200 z-50 flex flex-col transform transition-transform duration-300 ease-in-out">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-quizlet-primary to-brand-500 text-white">
        <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-1.5 rounded-lg">
                <Sparkles size={18} className="text-white" />
            </div>
            <div>
                <h3 className="font-semibold text-sm">Gemini Tutor</h3>
                <p className="text-xs text-brand-100">Powered by gemini-3-pro</p>
            </div>
        </div>
        <button onClick={onClose} className="hover:bg-white/20 p-1 rounded transition-colors">
            <X size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === Sender.User ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${msg.sender === Sender.User ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mt-1 ${msg.sender === Sender.User ? 'bg-gray-200 ml-2' : 'bg-brand-100 mr-2'}`}>
                    {msg.sender === Sender.User ? <User size={16} className="text-gray-600"/> : <Bot size={16} className="text-brand-600"/>}
                </div>
                <div className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.sender === Sender.User 
                        ? 'bg-brand-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                }`}>
                    {msg.isError ? <span className="text-red-500">{msg.text}</span> : msg.text}
                </div>
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length-1].sender === Sender.User && (
             <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm ml-10">
                    <Loader2 size={16} className="animate-spin text-brand-600" />
                </div>
             </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions (Contextual) */}
      {currentCard && !isLoading && (
          <div className="px-4 py-2 bg-gray-50 flex space-x-2 overflow-x-auto no-scrollbar">
              <button onClick={() => setInput(`Give me an example sentence for "${currentCard.term}"`)} className="whitespace-nowrap px-3 py-1 bg-white border border-brand-200 text-brand-600 text-xs rounded-full hover:bg-brand-50 transition-colors">
                  Example Sentence
              </button>
              <button onClick={() => setInput(`Explain the etymology of "${currentCard.term}"`)} className="whitespace-nowrap px-3 py-1 bg-white border border-brand-200 text-brand-600 text-xs rounded-full hover:bg-brand-50 transition-colors">
                  Etymology
              </button>
              <button onClick={() => setInput(`Quiz me on "${currentCard.term}"`)} className="whitespace-nowrap px-3 py-1 bg-white border border-brand-200 text-brand-600 text-xs rounded-full hover:bg-brand-50 transition-colors">
                  Quiz Me
              </button>
          </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask your AI tutor..."
                className="w-full pl-4 pr-12 py-3 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
                disabled={isLoading}
            />
            <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;