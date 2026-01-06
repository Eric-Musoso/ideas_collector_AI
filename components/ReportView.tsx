import React, { useState } from 'react';
import { SignalReport, GroundingSource } from '../types';
import SignalCard from './SignalCard';

interface ReportViewProps {
  topic: string;
  report: SignalReport;
  sources: GroundingSource[];
  onReset: () => void;
}

const ReportView: React.FC<ReportViewProps> = ({ topic, report, sources, onReset }) => {
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  const filteredSignals = report.signals.filter(s => filter === 'all' || s.confidence === filter);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header Stats */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{topic}</h1>
          <div className="flex gap-4 text-sm">
             <div className="text-zinc-400">
               Signals Found: <span className="text-white font-medium">{report.summary.totalSignals}</span>
             </div>
             <div className="text-zinc-400">
               High Confidence: <span className="text-emerald-400 font-medium">{report.summary.highConfidenceCount}</span>
             </div>
          </div>
        </div>
        <button 
          onClick={onReset}
          className="text-zinc-500 hover:text-white text-sm flex items-center gap-1 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12"/><path d="M3 3v9h9"/></svg>
          New Research
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Filters */}
          <div className="flex gap-2">
            {(['all', 'high', 'medium', 'low'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`
                  px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wide transition-all
                  ${filter === f 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'}
                `}
              >
                {f} Signals
              </button>
            ))}
          </div>

          {/* Signals List */}
          <div className="space-y-4">
            {filteredSignals.length === 0 ? (
              <div className="text-center py-20 text-zinc-500">
                No signals found for this filter.
              </div>
            ) : (
              filteredSignals.map(signal => (
                <SignalCard key={signal.id} signal={signal} />
              ))
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          
          {/* Next Steps */}
          <div className="glass-panel p-5 rounded-xl">
             <h3 className="text-zinc-100 font-semibold mb-4 flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
               Recommended Actions
             </h3>
             <ul className="space-y-3">
               {report.nextSteps.map((step, i) => (
                 <li key={i} className="text-sm text-zinc-400 flex gap-3">
                   <span className="text-zinc-600 font-mono">{i + 1}.</span>
                   {step}
                 </li>
               ))}
             </ul>
          </div>

          {/* Analyzed Sources */}
          <div className="glass-panel p-5 rounded-xl">
             <h3 className="text-zinc-100 font-semibold mb-4 flex items-center gap-2">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
               Validated Sources
             </h3>
             <div className="flex flex-wrap gap-2">
               {sources.length > 0 ? (
                 sources.slice(0, 8).map((source, i) => (
                   <a 
                      key={i} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-xs rounded truncate max-w-full block transition-colors"
                      title={source.title}
                   >
                     {new URL(source.uri).hostname.replace('www.', '')}
                   </a>
                 ))
               ) : (
                 <span className="text-zinc-600 text-sm">AI Knowledge Base (No live search used)</span>
               )}
             </div>
             {sources.length > 8 && (
                <p className="mt-2 text-xs text-zinc-600 text-center">+ {sources.length - 8} more</p>
             )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportView;
