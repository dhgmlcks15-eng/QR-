import React, { useState } from 'react';
import { Download, Check, Copy, ExternalLink, Sparkles, Smartphone } from 'lucide-react';

interface QrCardProps {
  originalUrl: string;
  shortUrl: string;
  label: string;
}

export const QrCard: React.FC<QrCardProps> = ({ originalUrl, shortUrl, label }) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  
  // Use a high-quality QR code API
  const qrSize = 400;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(shortUrl)}&margin=10&bgcolor=ffffff&color=000000&format=png`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      const safeLabel = label.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      link.download = `qrcode_${safeLabel}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed', error);
      alert('Could not download image automatically. You can right-click the QR code and "Save Image As".');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto animate-fade-in-up">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        
        {/* Card Header with Label */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-medium uppercase tracking-wider">
            <Smartphone className="w-4 h-4" />
            <span>Scan to Visit</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
            <Sparkles className="w-3 h-3" />
            <span>{label}</span>
          </div>
        </div>

        <div className="p-8 flex flex-col items-center">
          {/* QR Code */}
          <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm mb-8">
            <img 
              src={qrUrl} 
              alt={`QR code for ${shortUrl}`} 
              className="w-56 h-56 object-contain"
              crossOrigin="anonymous"
            />
          </div>

          {/* Short Link Action Bar */}
          <div className="w-full mb-6">
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">
              Shortened Link
            </label>
            <div className="flex shadow-sm rounded-lg overflow-hidden border border-slate-300 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
              <input 
                type="text" 
                readOnly 
                value={shortUrl} 
                className="flex-1 bg-slate-50 px-4 py-3 text-slate-700 font-medium outline-none"
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <button
                onClick={handleCopy}
                className={`px-5 font-medium transition-all duration-200 flex items-center gap-2 ${
                  copied 
                    ? 'bg-green-500 text-white' 
                    : 'bg-white text-slate-600 hover:bg-slate-50 border-l border-slate-300'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Action Buttons Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all active:transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {downloading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {downloading ? 'Saving...' : 'Save QR Image'}
            </button>
            
            <a
              href={shortUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-3.5 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-xl font-bold transition-all active:transform active:scale-95"
            >
              <ExternalLink className="w-5 h-5" />
              Test Link
            </a>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 w-full text-center">
            <p className="text-xs text-slate-400 truncate max-w-full px-4">
              Redirects to: <span className="text-slate-500 font-medium" title={originalUrl}>{originalUrl}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
