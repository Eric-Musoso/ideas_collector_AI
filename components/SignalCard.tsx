import React from 'react';
import { Signal } from '../types';

interface SignalCardProps {
  signal: Signal;
}

const SignalCard: React.FC<SignalCardProps> = ({ signal }) => {
  const scoreColors = {
    5: 'bg-red-500/20 text-red-400 border-red-500/50',
    4: 'bg-orange-500/20 text-orange-400 border-orange-500/50',
    3: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    2: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/50',
    1: 'bg-zinc-600/20 text-zinc-500 border-zinc-600/50',
  };
  
  // Safe default if score is out of bounds
  const badgeClass = scoreColors[signal.score as keyof typeof scoreColors] || scoreColors[1];

  return (
    <div className="glass-panel p-6 rounded-xl hover:bg-zinc-800/80 transition-colors border border-zinc-800 group">
      <div className="flex justify-between items-start gap-4 mb-4">
        <div>
           <div className="flex items-center gap-2 mb-1">
             <span className={`px-2 py-0.5 rounded text-xs font-bold border ${badgeClass}`}>
               Score: {signal.score}/5
             </span>
             <span className="text-xs text-zinc-500 uppercase tracking-wide font-medium">
               {signal.persona}
             </span>
           </div>
           <h3 className="text-lg font-medium text-zinc-100 leading-tight">
             {signal.statement}
           </h3>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-black/30 rounded-lg p-3 border border-zinc-800/50">
          <p className="text-xs text-zinc-500 mb-2 uppercase font-semibold tracking-wider">Evidence</p>
          <div className="space-y-2">
            {signal.evidence.map((quote, idx) => (
              <div key={idx} className="flex gap-2">
                <span className="text-zinc-600 select-none">"</span>
                <p className="text-sm text-zinc-300 italic">{quote}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <div>
             <p className="text-xs text-zinc-500 mb-1 uppercase font-semibold">Existing Solutions</p>
             <p className="text-sm text-zinc-400">{signal.existingSolutions}</p>
           </div>
           <div>
             <p className="text-xs text-indigo-400 mb-1 uppercase font-semibold">Opportunity</p>
             <p className="text-sm text-zinc-300">{signal.opportunity}</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SignalCard;
