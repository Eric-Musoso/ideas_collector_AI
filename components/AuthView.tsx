import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

const AuthView: React.FC = () => {
  // State for view switching: landing page vs auth forms
  const [view, setView] = useState<'landing' | 'login' | 'signup'>('landing');

  // State for Auth Forms
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (view === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              first_name: firstName,
              last_name: lastName,
            },
          },
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------------------------------------------
  // VIEW: LANDING PAGE
  // ----------------------------------------------------------------------
  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col font-sans selection:bg-indigo-500/30 animate-fade-in">
        
        {/* Navbar */}
        <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-900/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            </div>
            <span className="font-bold text-xl tracking-tight">SignalFinder.ai</span>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setView('login')}
              className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button 
              onClick={() => setView('signup')}
              className="text-sm font-medium bg-white text-black px-5 py-2.5 rounded-full hover:bg-zinc-200 transition-colors"
            >
              Get Started
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 relative overflow-hidden pb-20">
           
           {/* Background Glows */}
           <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

           <h1 className="text-5xl md:text-7xl font-bold text-center tracking-tight mb-8 leading-[1.1]">
             Find Problems <br className="hidden md:block" />
             <span className="text-zinc-500">Worth Solving</span>
           </h1>
           
           <p className="text-lg text-zinc-400 text-center max-w-2xl mb-12 leading-relaxed">
             Stop guessing. Analyze real complaints, frustrations, and emerging patterns from across the web. Get validated proof for your next venture.
           </p>

           {/* Fake Search Bar Input */}
           <div 
             onClick={() => setView('signup')}
             className="w-full max-w-2xl relative group cursor-pointer"
           >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500 animate-gradient-xy"></div>
              <div className="relative flex items-center bg-[#18181b] rounded-xl p-2 border border-zinc-800 group-hover:border-zinc-700 transition-colors shadow-2xl">
                 <div className="flex-1 px-4 py-3 text-zinc-500 text-lg flex items-center gap-3">
                   <span className="w-1.5 h-5 bg-zinc-700 rounded-full animate-pulse"></span>
                   e.g., "AI tools for fitness gym owners"
                 </div>
                 <button className="bg-zinc-800 group-hover:bg-zinc-700 text-zinc-200 px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
                   Find Problems
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                 </button>
              </div>
           </div>

           {/* Popular Tags */}
           <div className="mt-10 flex flex-wrap justify-center items-center gap-x-6 gap-y-3 text-sm text-zinc-500">
              <span className="uppercase tracking-wider font-bold text-zinc-700 text-xs">Popular:</span>
              {['Shopify Apps', 'Real Estate', 'Legal Tech', 'Creator Economy'].map(tag => (
                <span key={tag} className="hover:text-indigo-400 transition-colors cursor-pointer border-b border-transparent hover:border-indigo-400/30 pb-0.5">{tag}</span>
              ))}
           </div>
        </div>

        {/* Simple Footer */}
        <footer className="py-8 text-center text-zinc-600 text-sm">
           <div className="flex justify-center gap-6 mb-4">
             <span>Privacy</span>
             <span>Terms</span>
             <span>API Docs</span>
             <span>Pricing</span>
           </div>
           <p className="opacity-50">&copy; 2024 SignalFinder.ai — Validated Business Intelligence Engine</p>
        </footer>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // VIEW: AUTH FORMS (Login / Signup)
  // ----------------------------------------------------------------------
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 animate-fade-in bg-[#09090b]">
      {/* Back Button */}
      <button 
        onClick={() => {
            setView('landing'); 
            setError(null);
            setEmail('');
            setPassword('');
        }}
        className="absolute top-8 left-8 text-zinc-500 hover:text-white flex items-center gap-2 text-sm transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Home
      </button>

      <div className="w-full max-w-md">
        <div className="w-16 h-16 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-900/20 mx-auto mb-8">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">
          {view === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="text-zinc-400 mb-8">
          {view === 'login' 
            ? 'Sign in to access your research agent.' 
            : 'Join to start finding validated problem signals.'}
        </p>

        <form onSubmit={handleAuth} className="space-y-4">
          {view === 'signup' && (
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full bg-[#18181b] text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-zinc-800 placeholder-zinc-600"
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full bg-[#18181b] text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-zinc-800 placeholder-zinc-600"
                required
              />
            </div>
          )}
          
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#18181b] text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-zinc-800 placeholder-zinc-600"
            required
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#18181b] text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-zinc-800 placeholder-zinc-600"
            required
          />

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {view === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-zinc-500 text-sm">
          {view === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => {
                setView(view === 'login' ? 'signup' : 'login');
                setError(null);
            }} 
            className="text-indigo-400 hover:text-indigo-300 font-medium"
          >
            {view === 'login' ? 'Sign up' : 'Log in'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthView;