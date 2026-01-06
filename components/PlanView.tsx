import React from 'react';
import { ResearchPlan } from '../types';

interface PlanViewProps {
  topic: string;
  plan: ResearchPlan;
  onExecute: () => void;
  isExecuting: boolean;
}

const PlanView: React.FC<PlanViewProps> = ({ topic, plan, onExecute, isExecuting }) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in p-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-white">Research Strategy</h2>
        <p className="text-zinc-400">
          Targeting signals for: <span className="text-indigo-400 font-medium">{topic}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Subreddits */}
        <div className="glass-panel p-5 rounded-xl border-l-4 border-orange-500">
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
            <h3 className="font-medium text-zinc-200">Subreddits</h3>
          </div>
          <ul className="space-y-2">
            {plan.subreddits.map((sub, i) => (
              <li key={i} className="text-sm text-zinc-400 bg-zinc-800/50 px-2 py-1 rounded inline-block mr-2 mb-2">
                r/{sub}
              </li>
            ))}
          </ul>
        </div>

        {/* Search Queries */}
        <div className="glass-panel p-5 rounded-xl border-l-4 border-blue-500">
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="16.65"/></svg>
            <h3 className="font-medium text-zinc-200">Search Queries</h3>
          </div>
          <ul className="space-y-2">
            {plan.searchQueries.slice(0, 4).map((q, i) => (
              <li key={i} className="text-sm text-zinc-400 italic">"{q}"</li>
            ))}
          </ul>
        </div>

        {/* Review Sites */}
        <div className="glass-panel p-5 rounded-xl border-l-4 border-emerald-500">
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <h3 className="font-medium text-zinc-200">Review Sites</h3>
          </div>
          <ul className="space-y-2">
             {plan.reviewSites.map((site, i) => (
              <li key={i} className="text-sm text-zinc-400">• {site}</li>
            ))}
          </ul>
        </div>

        {/* Product Hunt */}
        <div className="glass-panel p-5 rounded-xl border-l-4 border-purple-500">
          <div className="flex items-center gap-2 mb-3">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
            <h3 className="font-medium text-zinc-200">Categories</h3>
          </div>
          <ul className="space-y-2">
            {plan.productHuntCategories.map((cat, i) => (
              <li key={i} className="text-sm text-zinc-400">• {cat}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="pt-6 flex justify-center">
        <button
          onClick={onExecute}
          disabled={isExecuting}
          className={`
            group relative flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-lg transition-all
            ${isExecuting 
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:scale-105 active:scale-95'}
          `}
        >
          {isExecuting ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Researching...
            </>
          ) : (
            <>
              Initialize Agent Scan
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </>
          )}
        </button>
      </div>
      
      {isExecuting && (
        <div className="text-center text-zinc-500 text-sm animate-pulse mt-4">
          Reading {plan.subreddits.length * 5}+ discussion threads & reviews...
        </div>
      )}
    </div>
  );
};

export default PlanView;
