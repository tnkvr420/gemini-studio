/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ImageStudio } from './components/ImageStudio';
import { VideoAnalyzer } from './components/VideoAnalyzer';
import { SmartSearch } from './components/SmartSearch';
import { QuickChat } from './components/QuickChat';
import { ImageIcon, VideoIcon, SearchIcon, SparklesIcon, ZapIcon } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'search' | 'chat'>('image');

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 font-sans selection:bg-indigo-500/30">
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">Gemini Studio</h1>
          </div>
          <nav className="flex gap-1 bg-neutral-900 p-1 rounded-lg border border-neutral-800 overflow-x-auto">
            <button
              onClick={() => setActiveTab('image')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'image' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Image Studio
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'video' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
              }`}
            >
              <VideoIcon className="w-4 h-4" />
              Analyzer
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'search' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
              }`}
            >
              <SearchIcon className="w-4 h-4" />
              Smart Search
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'chat' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
              }`}
            >
              <ZapIcon className="w-4 h-4" />
              Quick Chat
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'image' && <ImageStudio />}
        {activeTab === 'video' && <VideoAnalyzer />}
        {activeTab === 'search' && <SmartSearch />}
        {activeTab === 'chat' && <QuickChat />}
      </main>
    </div>
  );
}
