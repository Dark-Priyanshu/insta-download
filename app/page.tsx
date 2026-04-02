"use client";

import { useState } from 'react';
import { Download, Instagram, Loader2, Link2, ClipboardPaste, X } from 'lucide-react';
import { getInstagramMedia } from './actions';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const [downloadResult, setDownloadResult] = useState<{ 
    url: string; 
    type: 'image' | 'video';
    thumbnail?: string; 
    error?: string;
  } | null>(null);

  const fetchMedia = async (targetUrl: string) => {
    if (!targetUrl) return;
    
    setLoading(true);
    setDownloadResult(null);
    
    try {
      const result = await getInstagramMedia(targetUrl);
      
      if (result.success && result.url) {
        setDownloadResult({
          url: result.url,
          type: result.type as 'image' | 'video',
          thumbnail: result.thumbnail
        });
      } else {
        setDownloadResult({
          url: '',
          type: 'image',
          error: result.error || 'Failed to download media'
        });
      }
    } catch (error) {
       setDownloadResult({
          url: '',
          type: 'image',
          error: 'An unexpected error occurred'
       });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    fetchMedia(url);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        fetchMedia(text);
      }
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  };

  const handleClear = () => {
    setUrl('');
    setDownloadResult(null);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-500/20 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="z-10 w-full max-w-xl space-y-8 animate-fade-in">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/10 mb-4 backdrop-blur-sm shadow-lg ring-1 ring-white/20">
            <Instagram className="w-8 h-8 text-pink-500" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Insta<span className="gradient-text">Downloader</span>
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl max-w-md mx-auto">
            Download your favorite Instagram Reels, Photos, and Stories in seconds.
          </p>
        </div>

        <div className="glass-panel p-2 rounded-2xl sm:p-3 transition-all duration-300">
          <form onSubmit={handleDownload} className="relative flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground">
                <Link2 className="w-5 h-5 group-focus-within:text-purple-400 transition-colors" />
              </div>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste Instagram URL here..."
                className="w-full h-14 pl-10 pr-24 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all placeholder:text-muted-foreground/50 text-foreground"
              />
              <div className="absolute inset-y-0 right-2 flex items-center gap-1">
                {url && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="p-2 text-muted-foreground hover:text-white transition-colors"
                    title="Clear"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePaste}
                  className="p-2 text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1 bg-purple-500/10 rounded-lg"
                  title="Paste from clipboard"
                >
                  <ClipboardPaste className="w-5 h-5" />
                  <span className="text-xs font-semibold pr-1 hidden sm:inline">Paste</span>
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !url}
              className="h-14 px-8 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold transition-all hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group whitespace-nowrap"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Download
                  <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        {downloadResult?.error && (
             <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-center animate-fade-in">
                {downloadResult.error}
             </div>
        )}


        {downloadResult && !downloadResult.error && (
          <div className="glass-panel p-4 rounded-2xl animate-fade-in">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black/40 mb-4 relative group">
              {downloadResult.type === 'video' ? (
                <video 
                   src={downloadResult.url} 
                   controls 
                   className="w-full h-full object-cover"
                   poster={downloadResult.thumbnail}
                />
              ) : (
                <img 
                  src={downloadResult.url} 
                  alt="Downloaded content" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              
              {downloadResult.type === 'image' && (
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                   <a href={downloadResult.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors text-white">
                      <Download className="w-6 h-6" />
                   </a>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between px-2">
               <div className="text-sm font-medium text-white/80">
                 {downloadResult.type === 'video' ? 'Video Ready' : 'Image Ready'}
               </div>
               <a 
                 href={downloadResult.url} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="text-sm text-purple-400 hover:text-purple-300 transition-colors font-medium"
               >
                 Download {downloadResult.type === 'video' ? 'MP4' : 'Image'}
               </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 text-center text-sm text-muted-foreground">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <div className="font-semibold text-foreground mb-1">Fast</div>
            Instant downloads
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <div className="font-semibold text-foreground mb-1">High Quality</div>
            Original resolution
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
            <div className="font-semibold text-foreground mb-1">Free</div>
            No watermarks
          </div>
        </div>
      </div>
    </main>
  );
}
