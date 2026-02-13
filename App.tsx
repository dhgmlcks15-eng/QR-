import React, { useState } from 'react';
import { Link2, ArrowRight, Wand2, RefreshCw, Tag } from 'lucide-react';
import { shortenUrl } from './services/urlService';
import { generateSmartLabel } from './services/geminiService';
import { QrCard } from './components/QrCard';
import { AppState, ShortenResult } from './types';

function App() {
  const [urlInput, setUrlInput] = useState('');
  const [aliasInput, setAliasInput] = useState('');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<ShortenResult | null>(null);
  const [useAI, setUseAI] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput) return;

    // Basic URL validation
    let validUrl = urlInput.trim();
    if (!/^https?:\/\//i.test(validUrl)) {
      validUrl = 'https://' + validUrl;
    }

    setAppState(AppState.LOADING);
    setResult(null);

    try {
      // Pass the alias if provided
      const finalAlias = aliasInput.trim() || undefined;

      // Parallel execution for speed, but robust enough to handle failures individually
      const shortUrlPromise = shortenUrl(validUrl, finalAlias);
      const labelPromise = useAI ? generateSmartLabel(validUrl) : Promise.resolve('Short Link');

      const [shortUrl, label] = await Promise.all([shortUrlPromise, labelPromise]);

      setResult({
        originalUrl: validUrl,
        shortUrl,
        label
      });
      setAppState(AppState.SUCCESS);
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setUrlInput('');
    setAliasInput('');
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
      
      {/* Background Decor */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-purple-200 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob"></div>
        <div className="absolute top-[20%] left-[-10%] w-[400px] h-[400px] bg-indigo-200 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-pink-200 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full px-6 py-6 flex justify-between items-center max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 text-white p-2 rounded-lg">
            <Link2 className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900">LinkSnap AI</span>
        </div>
        <a 
          href="https://github.com" 
          target="_blank" 
          rel="noreferrer" 
          className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          GitHub
        </a>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 w-full max-w-5xl mx-auto">
        
        {/* Intro Section - Hide when showing result on mobile to save space, show always on desktop */}
        <div className={`text-center mb-12 max-w-2xl transition-all duration-500 ${appState === AppState.SUCCESS ? 'hidden lg:block lg:opacity-50' : 'opacity-100'}`}>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-900">
            Shorten Links. <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600">
              Generate Smart QR Codes.
            </span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            Paste any long URL below. We'll shorten it and use <span className="font-semibold text-indigo-600">Gemini AI</span> to automatically label your downloadable QR code.
          </p>
        </div>

        {/* Input Form Area */}
        {appState !== AppState.SUCCESS && (
          <div className="w-full max-w-xl animate-fade-in-up">
            <form onSubmit={handleSubmit} className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
              <div className="relative bg-white p-2 rounded-xl shadow-xl flex flex-col border border-slate-100">
                
                {/* Main URL Input */}
                <div className="flex items-center px-2">
                  <div className="p-2 text-slate-400">
                    <Link2 className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    placeholder="Paste your long link here..."
                    className="flex-1 bg-transparent border-none outline-none text-lg px-2 py-4 text-slate-800 placeholder:text-slate-400 w-full"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    disabled={appState === AppState.LOADING}
                    autoFocus
                  />
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100 w-full mx-auto"></div>

                {/* Alias Input + Button Row */}
                <div className="flex items-center gap-2 p-2 pt-3">
                  <div className="flex-1 flex items-center bg-slate-50 rounded-lg border border-slate-200 px-3 py-1 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                      <Tag className="w-4 h-4 text-slate-400 mr-2" />
                      <span className="text-slate-400 text-sm font-medium select-none mr-1">/</span>
                      <input 
                        type="text"
                        placeholder="custom-alias (opt)"
                        className="flex-1 bg-transparent border-none outline-none text-sm px-1 py-2 text-slate-700 placeholder:text-slate-400"
                        value={aliasInput}
                        onChange={(e) => setAliasInput(e.target.value)}
                        disabled={appState === AppState.LOADING}
                      />
                  </div>

                  <button
                    type="submit"
                    disabled={!urlInput || appState === AppState.LOADING}
                    className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg px-6 py-2.5 font-medium transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed whitespace-nowrap shadow-md h-full"
                  >
                    {appState === AppState.LOADING ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Shorten <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            </form>

            {/* AI Toggle */}
            <div className="mt-4 flex items-center justify-center gap-2">
              <button 
                type="button"
                onClick={() => setUseAI(!useAI)}
                className={`flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-full transition-colors border ${useAI ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-transparent text-slate-500 border-transparent hover:bg-slate-100'}`}
              >
                <Wand2 className={`w-3.5 h-3.5 ${useAI ? 'fill-indigo-300' : ''}`} />
                {useAI ? 'AI Labeling Active' : 'Enable AI Labeling'}
              </button>
            </div>
            
            {appState === AppState.ERROR && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm text-center rounded-lg border border-red-100 animate-pulse">
                Oops! Failed to shorten. The custom alias might be taken or invalid.
              </div>
            )}
          </div>
        )}

        {/* Result Area */}
        {appState === AppState.SUCCESS && result && (
          <div className="w-full flex flex-col items-center animate-fade-in-up">
            <QrCard 
              originalUrl={result.originalUrl}
              shortUrl={result.shortUrl}
              label={result.label || 'Link'}
            />
            
            <button 
              onClick={handleReset}
              className="mt-8 text-slate-500 hover:text-slate-900 font-medium flex items-center gap-2 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Shorten another link
            </button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full py-6 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} LinkSnap AI. Powered by Gemini.</p>
      </footer>
      
    </div>
  );
}

export default App;