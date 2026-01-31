import React from 'react';
import { Sparkles } from 'lucide-react';

interface InputAreaProps {
  value: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ value, onChange, onAnalyze, isLoading }) => {
  return (
    <div className="flex flex-col h-full gap-4">
      <textarea
        className="flex-1 w-full p-4 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all shadow-inner text-sm leading-relaxed"
        placeholder="Cole a conversa do WhatsApp aqui... Ex: 'João quer comprar apto em Araucária...'"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      
      <button
        onClick={onAnalyze}
        disabled={isLoading || !value.trim()}
        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Analisando...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>Analisar Conversa</span>
          </>
        )}
      </button>
    </div>
  );
};