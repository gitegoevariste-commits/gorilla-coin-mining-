
import React from 'react';
import { X, ShieldCheck, ScrollText } from 'lucide-react';
import { TERMS_CONTENT } from '../constants';
import { Language } from '../types';

interface TermsModalProps {
  language: Language;
  onClose: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ language, onClose }) => {
  const content = TERMS_CONTENT[language];

  return (
    <div className="fixed inset-0 z-[300] bg-gray-900/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300 overflow-hidden">
        {/* Header */}
        <div className="rw-gradient p-8 text-white relative">
          <button 
            onClick={onClose}
            className="absolute right-6 top-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all"
          >
            <X size={20} />
          </button>
          <div className="w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center mb-4">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-2xl font-black italic tracking-tight">{content.title}</h2>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
          {content.sections.map((section, index) => (
            <div key={index} className="space-y-3">
              <div className="flex items-center space-x-2 text-blue-600">
                <ScrollText size={16} />
                <h4 className="text-[10px] font-black uppercase tracking-widest">{section.title}</h4>
              </div>
              <p className="text-sm text-gray-600 font-medium leading-relaxed">
                {section.content}
              </p>
            </div>
          ))}

          <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 mt-4">
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest text-center mb-1">Notice</p>
            <p className="text-[9px] text-blue-400 font-bold text-center leading-relaxed italic">
              By using Gorilla Coin, you acknowledge that you have read and understood these rules. We reserve the right to update these terms to protect our Rwandan digital economy.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100">
          <button 
            onClick={onClose}
            className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all"
          >
            I UNDERSTAND & AGREE
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
