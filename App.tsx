import React, { useState, useEffect } from 'react';
import { BookOpen, Layers, Plus, Settings, MessageSquare, ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';
import * as XLSX from 'xlsx'; // Import for bundle availability check/usage

import FileUpload from './components/FileUpload';
import Flashcard from './components/Flashcard';
import ChatBot from './components/ChatBot';
import { StudySet, Flashcard as FlashcardType } from './types';
import { generateExampleSentence } from './services/geminiService';

const App: React.FC = () => {
  // Application State
  const [sets, setSets] = useState<StudySet[]>([]);
  const [activeSet, setActiveSet] = useState<StudySet | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Load initial demo set if empty
  useEffect(() => {
    if (sets.length === 0) {
      const demoSet: StudySet = {
        id: 'demo',
        title: 'Advanced English Vocabulary',
        description: 'Demo set with GRE level words',
        createdAt: Date.now(),
        cards: [
          { id: '1', term: 'Ephemeral', definition: 'Lasting for a very short time.', masteryLevel: 0, exampleSentence: 'Fashions are ephemeral, changing with every season.' },
          { id: '2', term: 'Serendipity', definition: 'The occurrence and development of events by chance in a happy or beneficial way.', masteryLevel: 0 },
          { id: '3', term: 'Obfuscate', definition: 'Render obscure, unclear, or unintelligible.', masteryLevel: 0 },
          { id: '4', term: 'Mellifluous', definition: '(of a voice or words) sweet or musical; pleasant to hear.', masteryLevel: 0 },
        ]
      };
      setSets([demoSet]);
      setActiveSet(demoSet);
    }
  }, []);

  // Text to Speech
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to detect if it's English or Chinese based on simple unicode check for simplicity
      // In a real app, the Flashcard data should hold language codes
      const hasChinese = /[\u4e00-\u9fa5]/.test(text);
      utterance.lang = hasChinese ? 'zh-CN' : 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSetCreated = (newSet: StudySet) => {
    setSets(prev => [newSet, ...prev]);
    setActiveSet(newSet);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const handleNext = () => {
    if (activeSet && currentCardIndex < activeSet.cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev + 1), 150);
    }
  };

  const handlePrev = () => {
    if (currentCardIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev - 1), 150);
    }
  };

  // Auto-generate example sentence if missing when card becomes active
  useEffect(() => {
    if (activeSet && activeSet.cards[currentCardIndex]) {
        const card = activeSet.cards[currentCardIndex];
        if (!card.exampleSentence && process.env.API_KEY) {
            generateExampleSentence(card.term).then(sentence => {
                if (sentence) {
                    const updatedCards = [...activeSet.cards];
                    updatedCards[currentCardIndex] = { ...card, exampleSentence: sentence };
                    const updatedSet = { ...activeSet, cards: updatedCards };
                    
                    setActiveSet(updatedSet);
                    setSets(prev => prev.map(s => s.id === updatedSet.id ? updatedSet : s));
                }
            });
        }
    }
  }, [currentCardIndex, activeSet?.id]); // Only run when index or set changes

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-100 flex items-center space-x-2">
            <div className="bg-brand-600 p-2 rounded-lg">
                 <BookOpen className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">QuizGenius</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">Library</div>
            {sets.map(set => (
                <button
                    key={set.id}
                    onClick={() => { setActiveSet(set); setCurrentCardIndex(0); setIsFlipped(false); }}
                    className={`w-full text-left px-4 py-3 rounded-xl flex items-center space-x-3 transition-all ${
                        activeSet?.id === set.id 
                        ? 'bg-brand-50 text-brand-700 font-medium ring-1 ring-brand-200 shadow-sm' 
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                >
                    <Layers size={18} />
                    <span className="truncate">{set.title}</span>
                </button>
            ))}
            
            <button 
                onClick={() => setActiveSet(null)}
                className="w-full mt-4 border border-dashed border-gray-300 text-gray-500 rounded-xl px-4 py-3 flex items-center justify-center hover:border-brand-400 hover:text-brand-600 hover:bg-brand-50 transition-all group"
            >
                <Plus size={18} className="mr-2 group-hover:scale-110 transition-transform" />
                <span>Import New Set</span>
            </button>
        </div>

        <div className="p-4 border-t border-gray-100">
             <div className="text-xs text-gray-400 text-center">v1.0.0 • React + Gemini</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        
        {/* Mobile Header */}
        <div className="md:hidden p-4 bg-white shadow-sm flex items-center justify-between">
            <div className="font-bold text-gray-800 flex items-center space-x-2">
                <BookOpen className="text-brand-600" size={20} />
                <span>QuizGenius</span>
            </div>
             <button 
                onClick={() => setIsChatOpen(!isChatOpen)}
                className="p-2 bg-brand-50 text-brand-600 rounded-full relative"
             >
                 <MessageSquare size={20} />
             </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-slate-50 relative">
            
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-brand-100/50 to-transparent pointer-events-none" />

            {!activeSet ? (
                <div className="max-w-xl w-full bg-white p-8 rounded-2xl shadow-xl border border-gray-100 z-10">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Create a new study set</h2>
                    <p className="text-gray-500 mb-6">Import data from Excel/CSV to generate flashcards instantly.</p>
                    <FileUpload onSetCreated={handleSetCreated} />
                </div>
            ) : (
                <div className="w-full max-w-4xl flex flex-col items-center z-10">
                    
                    {/* Header for Set */}
                    <div className="w-full flex justify-between items-end mb-6 px-2">
                        <div>
                             <h2 className="text-2xl font-bold text-gray-800">{activeSet.title}</h2>
                             <p className="text-gray-500 text-sm mt-1">
                                Card {currentCardIndex + 1} of {activeSet.cards.length}
                             </p>
                        </div>
                    </div>

                    {/* Flashcard Area */}
                    <div className="w-full flex justify-center mb-8">
                         {activeSet.cards.length > 0 && (
                             <Flashcard 
                                card={activeSet.cards[currentCardIndex]}
                                isFlipped={isFlipped}
                                onFlip={() => setIsFlipped(!isFlipped)}
                                onSpeak={speak}
                             />
                         )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center space-x-6">
                        <button 
                            onClick={handlePrev}
                            disabled={currentCardIndex === 0}
                            className="p-4 rounded-full bg-white shadow-md border border-gray-100 text-gray-600 hover:text-brand-600 hover:scale-110 active:scale-95 disabled:opacity-30 disabled:hover:scale-100 transition-all"
                        >
                            <ChevronLeft size={24} />
                        </button>

                        <div className="h-2 w-48 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-brand-500 transition-all duration-300" 
                                style={{ width: `${((currentCardIndex + 1) / activeSet.cards.length) * 100}%` }}
                            />
                        </div>

                        <button 
                            onClick={handleNext}
                            disabled={currentCardIndex === activeSet.cards.length - 1}
                            className="p-4 rounded-full bg-white shadow-md border border-gray-100 text-gray-600 hover:text-brand-600 hover:scale-110 active:scale-95 disabled:opacity-30 disabled:hover:scale-100 transition-all"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </div>

                </div>
            )}
        </div>

        {/* Floating Chat Button (Desktop) */}
        {!isChatOpen && activeSet && (
             <button 
                onClick={() => setIsChatOpen(true)}
                className="hidden md:flex absolute bottom-8 right-8 bg-gradient-to-r from-quizlet-primary to-brand-500 text-white p-4 rounded-full shadow-lg hover:shadow-brand-500/30 hover:scale-105 transition-all items-center space-x-2 z-20"
            >
                <Sparkles size={20} />
                <span className="font-semibold">Ask AI Tutor</span>
            </button>
        )}
      </div>

      {/* Chat Sidebar */}
      <ChatBot 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)}
        currentCard={activeSet?.cards[currentCardIndex]}
      />

    </div>
  );
};

export default App;