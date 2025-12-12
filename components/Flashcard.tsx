import React, { useState, useEffect } from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { Flashcard as FlashcardType } from '../types';

interface FlashcardProps {
  card: FlashcardType;
  isFlipped: boolean;
  onFlip: () => void;
  onSpeak: (text: string) => void;
}

const Flashcard: React.FC<FlashcardProps> = ({ card, isFlipped, onFlip, onSpeak }) => {
  
  return (
    <div 
        className="relative w-full max-w-2xl h-96 cursor-pointer group perspective-1000"
        onClick={onFlip}
    >
      <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front Side (English Term) */}
        <div className="absolute w-full h-full bg-white rounded-2xl shadow-lg border-b-4 border-gray-200 flex flex-col items-center justify-center p-8 backface-hidden">
            <div className="absolute top-4 right-4 flex space-x-2">
                <button 
                    onClick={(e) => { e.stopPropagation(); onSpeak(card.term); }}
                    className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-full transition-colors"
                    title="Pronounce"
                >
                    <Volume2 size={20} />
                </button>
            </div>
            <div className="text-center">
                <h2 className="text-4xl font-bold text-gray-800 mb-4">{card.term}</h2>
                <p className="text-gray-400 text-sm uppercase tracking-wider font-semibold">Term</p>
            </div>
            <div className="absolute bottom-6 text-gray-400 text-sm">
                Click to flip
            </div>
        </div>

        {/* Back Side (Definition) */}
        <div className="absolute w-full h-full bg-white rounded-2xl shadow-lg border-b-4 border-brand-200 flex flex-col items-center justify-center p-8 backface-hidden rotate-y-180">
            <div className="absolute top-4 right-4 flex space-x-2">
                 <button 
                    onClick={(e) => { e.stopPropagation(); onSpeak(card.definition); }}
                    className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-full transition-colors"
                >
                    <Volume2 size={20} />
                </button>
            </div>
            
            <div className="text-center max-w-lg overflow-y-auto max-h-64">
                <h3 className="text-2xl font-medium text-gray-700 leading-relaxed mb-6">{card.definition}</h3>
                
                {card.exampleSentence && (
                    <div className="mt-4 p-4 bg-brand-50 rounded-lg border border-brand-100 text-left">
                        <div className="flex items-center text-brand-600 mb-1">
                            <Sparkles size={14} className="mr-1" />
                            <span className="text-xs font-bold uppercase">AI Example</span>
                        </div>
                        <p className="text-gray-700 italic text-sm">"{card.exampleSentence}"</p>
                    </div>
                )}

                <p className="text-gray-400 text-sm uppercase tracking-wider font-semibold mt-4">Definition</p>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Flashcard;