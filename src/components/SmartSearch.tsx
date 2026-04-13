import { useState } from 'react';
import { SearchIcon, Loader2Icon, GlobeIcon, ArrowRightIcon } from 'lucide-react';
import { smartSearch } from '../lib/gemini';
import Markdown from 'react-markdown';

export function SmartSearch() {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [result, setResult] = useState<{ text: string; sources: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setError(null);
    try {
      const res = await smartSearch(query);
      setResult(res);
    } catch (err: any) {
      setError(err.message || "An error occurred during search.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <GlobeIcon className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">Smart Search</h2>
        <p className="text-neutral-400 max-w-2xl mx-auto">
          Ask anything. Gemini will search the web to provide up-to-date, grounded answers.
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <SearchIcon className="w-5 h-5 text-neutral-500" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What would you like to know?"
          className="w-full bg-neutral-900 border border-neutral-800 rounded-full py-4 pl-12 pr-32 text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm"
        />
        <button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="absolute inset-y-2 right-2 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-full font-medium transition-colors flex items-center gap-2"
        >
          {isSearching ? (
            <Loader2Icon className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Search
              <ArrowRightIcon className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-center max-w-2xl mx-auto">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 space-y-8 shadow-sm">
          <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-a:text-blue-400 hover:prose-a:text-blue-300">
            <Markdown>{result.text}</Markdown>
          </div>
          
          {result.sources.length > 0 && (
            <div className="pt-6 border-t border-neutral-800">
              <h3 className="text-sm font-medium text-neutral-400 mb-4 flex items-center gap-2">
                <GlobeIcon className="w-4 h-4" />
                Sources
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.sources.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors truncate max-w-[300px]"
                  >
                    {new URL(url).hostname}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
