import React, { useState, useEffect } from 'react';
import { generateResearchPlan, executeResearch } from './services/geminiService';
import { supabase, decrementCredits } from './services/supabaseClient';
import { ResearchPlan, SignalReport, GroundingSource, UserProfile } from './types';
import PlanView from './components/PlanView';
import ReportView from './components/ReportView';
import AuthView from './components/AuthView';
import { Session } from '@supabase/supabase-js';

type AppState = 'input' | 'planning' | 'plan_ready' | 'researching' | 'results' | 'error';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [topic, setTopic] = useState('');
  const [appState, setAppState] = useState<AppState>('input');
  const [plan, setPlan] = useState<ResearchPlan | null>(null);
  const [report, setReport] = useState<SignalReport | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setAuthLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) {
        console.error('Error fetching profile:', error);
      }
      if (data) {
        setProfile(data as UserProfile);
      }
    } catch (err) {
      console.error("Unexpected error fetching profile", err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setAppState('planning');
    setError(null);
    try {
      const result = await generateResearchPlan(topic);
      setPlan(result);
      setAppState('plan_ready');
    } catch (err) {
      console.error(err);
      setError("Failed to create research plan. Please try again.");
      setAppState('input');
    }
  };

  const handleExecuteResearch = async () => {
    if (!topic || !plan || !session) return;
    
    // Guard against missing profile
    if (!profile) {
      setError("User profile not found. Please refresh the page.");
      return;
    }

    if (profile.credits_balance <= 0) {
      setError("Insufficient credits. Please upgrade or top up to continue.");
      return;
    }

    setAppState('researching');
    try {
      // Execute Research
      const result = await executeResearch(topic, plan);
      
      if (result.report) {
        // Decrement Credits on success
        try {
          await decrementCredits(session.user.id);
          // Refresh profile to show new credit count
          await fetchProfile(session.user.id);
        } catch (creditErr) {
          console.error("Failed to deduct credit:", creditErr);
        }

        setReport(result.report);
        setSources(result.sources);
        setAppState('results');
      } else {
        throw new Error("Report generation returned empty.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to execute research. Gemini might be busy or the topic was too obscure.");
      setAppState('plan_ready');
    }
  };

  const reset = () => {
    setTopic('');
    setPlan(null);
    setReport(null);
    setSources([]);
    setAppState('input');
    setError(null);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    reset();
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#09090b] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-600 rounded-full border-t-transparent"></div>
          <p className="text-zinc-500 text-sm">Loading Signal Finder...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthView />;
  }

  return (
    <div className="flex h-screen bg-[#09090b] overflow-hidden text-zinc-100">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 flex flex-col bg-[#0c0c0e]">
        <div className="p-6 flex items-center gap-3">
           <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-900/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
           </div>
           <span className="font-bold tracking-tight">Signal Finder</span>
        </div>

        <div className="px-4 mb-6 space-y-3">
           {/* Credits Card */}
           <div className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-800">
              <p className="text-xs text-zinc-500 uppercase font-semibold mb-2">Credits Remaining</p>
              <div className="flex items-end justify-between">
                <span className={`text-2xl font-bold ${profile?.credits_balance === 0 ? 'text-red-400' : 'text-white'}`}>
                  {profile?.credits_balance ?? 0}
                </span>
                {profile?.is_pro ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">PRO</span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-700/50 text-zinc-400 border border-zinc-700">FREE</span>
                )}
              </div>
           </div>
           
           {/* Stats Row */}
           <div className="flex justify-between px-2">
             <div className="text-xs text-zinc-500">
                Lifetime Used: <span className="text-zinc-300 font-medium">{profile?.credits_used ?? 0}</span>
             </div>
           </div>
        </div>

        <nav className="flex-1 flex flex-col px-4 gap-1">
          <button 
            onClick={reset}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${appState === 'input' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="12" x2="12" y1="8" y2="16"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
            New Research
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-800">
           <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-semibold uppercase">
                {(profile?.first_name?.[0] || session.user.email?.[0] || 'U')}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm text-white font-medium truncate">
                  {profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}` : 'User'}
                </p>
                <p className="text-xs text-zinc-500 truncate">{session.user.email}</p>
              </div>
           </div>
           <button onClick={handleSignOut} className="w-full text-xs text-zinc-500 hover:text-white flex items-center gap-2">
             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
             Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        <div className="max-w-6xl mx-auto px-6 py-10 min-h-full">
          
          {/* Top Bar for states other than input */}
          {appState !== 'input' && appState !== 'results' && (
             <div className="mb-8 flex items-center justify-between">
                <div 
                  onClick={reset}
                  className="text-sm font-medium text-zinc-500 cursor-pointer hover:text-indigo-400 flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                  Back
                </div>
                <div className="flex items-center gap-2 text-sm font-mono text-zinc-600">
                   <div className={`w-2 h-2 rounded-full ${appState === 'planning' || appState === 'researching' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                   AGENT STATUS: {appState.toUpperCase().replace('_', ' ')}
                </div>
             </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          {/* VIEW: Input */}
          {appState === 'input' && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-fade-in">
              <div className="space-y-4 max-w-lg">
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent pb-2">
                  Problem Signal Finder
                </h1>
                <p className="text-zinc-400 text-lg">
                  Validate your startup idea. Our AI agent researches real communities to find painful problems worth solving.
                </p>
              </div>
              
              <form onSubmit={handleCreatePlan} className="w-full max-w-xl relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. AI automation for gym owners"
                    className="w-full bg-[#18181b] text-white px-6 py-4 rounded-xl focus:outline-none focus:bg-[#202024] placeholder-zinc-600 text-lg transition-colors pr-14 shadow-2xl"
                  />
                  <button 
                    type="submit"
                    disabled={!topic.trim()}
                    className="absolute right-2 p-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white transition-colors disabled:opacity-0 disabled:pointer-events-none"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  </button>
                </div>
              </form>
              
              <div className="flex gap-3 text-xs text-zinc-600 mt-8">
                <span className="bg-zinc-800/50 px-3 py-1 rounded-full border border-zinc-800">Frequency Analysis</span>
                <span className="bg-zinc-800/50 px-3 py-1 rounded-full border border-zinc-800">Intensity Scoring</span>
                <span className="bg-zinc-800/50 px-3 py-1 rounded-full border border-zinc-800">Willingness to Pay</span>
              </div>
            </div>
          )}

          {/* VIEW: Planning (Loading) */}
          {appState === 'planning' && (
             <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6 animate-pulse">
                <div className="w-16 h-16 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin"></div>
                <div>
                  <h3 className="text-xl font-medium text-white mb-2">Analyzing Topic Space</h3>
                  <p className="text-zinc-500">Mapping relevant communities and search vectors...</p>
                </div>
             </div>
          )}

          {/* VIEW: Plan Ready */}
          {appState === 'plan_ready' && plan && (
            <PlanView 
              topic={topic}
              plan={plan}
              onExecute={handleExecuteResearch}
              isExecuting={false}
            />
          )}

          {/* VIEW: Researching (Loading) */}
          {appState === 'researching' && plan && (
            <PlanView 
              topic={topic}
              plan={plan}
              onExecute={() => {}}
              isExecuting={true}
            />
          )}

          {/* VIEW: Results */}
          {appState === 'results' && report && (
            <ReportView 
              topic={topic}
              report={report}
              sources={sources}
              onReset={reset}
            />
          )}

        </div>
      </main>
    </div>
  );
}
