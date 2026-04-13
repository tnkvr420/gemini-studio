import { useState } from 'react';
import { UploadIcon, XIcon, FileVideoIcon, Loader2Icon, BrainCircuitIcon } from 'lucide-react';
import { analyzeMedia } from '../lib/gemini';
import Markdown from 'react-markdown';

export function VideoAnalyzer() {
  const [media, setMedia] = useState<{ data: string; mimeType: string } | null>(null);
  const [prompt, setPrompt] = useState('Analyze this video and describe what is happening in detail.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setMedia({
        data: event.target?.result as string,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!prompt || !media) return;

    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeMedia(media, prompt);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-5">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <BrainCircuitIcon className="w-5 h-5 text-purple-400" />
            Media Analyzer
          </h2>
          
          <div className="space-y-3">
            <label className="block text-sm font-medium text-neutral-400">Media File</label>
            {media ? (
              <div className="relative rounded-lg overflow-hidden border border-neutral-800 group bg-black flex items-center justify-center h-48">
                {media.mimeType.startsWith('video/') ? (
                  <video src={media.data} controls className="max-h-full max-w-full" />
                ) : (
                  <img src={media.data} alt="Media" className="max-h-full max-w-full object-contain" />
                )}
                <button onClick={() => setMedia(null)} className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/80 rounded-md backdrop-blur-sm transition-colors">
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-neutral-800 rounded-lg hover:border-neutral-700 hover:bg-neutral-800/30 transition-colors cursor-pointer">
                <FileVideoIcon className="w-8 h-8 text-neutral-500 mb-3" />
                <span className="text-sm text-neutral-400 font-medium">Upload Video or Image</span>
                <span className="text-xs text-neutral-600 mt-1">MP4, WebM, PNG, JPG</span>
                <input type="file" accept="video/*,image/*" className="hidden" onChange={handleFileChange} />
              </label>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-neutral-400">Analysis Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none h-24"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !media || !prompt}
            className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2Icon className="w-5 h-5 animate-spin" />
                Analyzing (High Thinking)...
              </>
            ) : (
              <>
                <BrainCircuitIcon className="w-5 h-5" />
                Analyze Media
              </>
            )}
          </button>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 h-full min-h-[600px] flex flex-col">
          <h2 className="text-lg font-medium mb-4">Analysis Result</h2>
          <div className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 p-6 overflow-auto">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-neutral-500">
                <Loader2Icon className="w-8 h-8 animate-spin text-purple-500" />
                <p>Analyzing with high thinking level...</p>
              </div>
            ) : result ? (
              <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-neutral-900 prose-pre:border prose-pre:border-neutral-800">
                <Markdown>{result}</Markdown>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-neutral-600">
                <BrainCircuitIcon className="w-12 h-12 opacity-50" />
                <p>Upload media and run analysis to see results</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
