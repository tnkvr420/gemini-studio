import { useState, useRef } from 'react';
import { UploadIcon, XIcon, Image as ImageIcon, Wand2Icon, Loader2Icon, FilmIcon, SparklesIcon, DownloadIcon } from 'lucide-react';
import { editImage, enhancePrompt } from '../lib/gemini';

const ASPECT_RATIOS = [
  { label: '1x1 (Square)', value: '1:1' },
  { label: 'Landscape (16:9)', value: '16:9' },
  { label: 'Portrait (9:16)', value: '9:16' }
];
const SIZES = ['512px', '1K', '2K', '4K'];
const MODELS = [
  { id: 'gemini-3.1-flash-image-preview', name: 'Flash Image (Fast, General)' },
  { id: 'gemini-3-pro-image-preview', name: 'Pro Image (Studio Quality)' }
];

export function ImageStudio() {
  const [prompt, setPrompt] = useState('');
  const [isCinematicMode, setIsCinematicMode] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [mainImage, setMainImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [refImages, setRefImages] = useState<{ data: string; mimeType: string }[]>([]);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [model, setModel] = useState(MODELS[0].id);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: any) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setter({
        data: event.target?.result as string,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAddRefImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      setRefImages(prev => [...prev, {
        data: event.target?.result as string,
        mimeType: file.type
      }]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeRefImage = (index: number) => {
    setRefImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleEnhance = async () => {
    if (!prompt) return;
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePrompt(prompt);
      setPrompt(enhanced);
    } catch (err) {
      console.error(err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Fill white background in case of transparency
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      const jpegUrl = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.href = jpegUrl;
      link.download = `gemini-studio-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    img.src = resultImage;
  };

  const handleGenerate = async () => {
    if (!prompt) {
      setError("Please enter a prompt.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    const finalPrompt = (isCinematicMode && mainImage)
      ? `Replace the background with a cinematic, highly detailed, dramatic lighting scene of: ${prompt}. Keep the main subject exactly the same, but integrate them perfectly into this new cinematic environment with matching lighting and shadows. 8k resolution, photorealistic movie scene.`
      : prompt;

    try {
      const result = await editImage({
        mainImage: mainImage || undefined,
        referenceImages: refImages.length > 0 ? refImages : undefined,
        prompt: finalPrompt,
        aspectRatio,
        imageSize,
        model
      });
      setResultImage(result);
    } catch (err: any) {
      setError(err.message || "An error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column: Controls */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-5">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <Wand2Icon className="w-5 h-5 text-indigo-400" />
            Image Settings
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-neutral-400">Prompt</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleEnhance}
                  disabled={isEnhancing || !prompt}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors bg-neutral-800 text-neutral-300 hover:bg-neutral-700 disabled:opacity-50"
                  title="Enhance prompt with Gemini"
                >
                  {isEnhancing ? <Loader2Icon className="w-3.5 h-3.5 animate-spin" /> : <SparklesIcon className="w-3.5 h-3.5" />}
                  Enhance
                </button>
                <button
                  onClick={() => setIsCinematicMode(!isCinematicMode)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    isCinematicMode 
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' 
                      : 'bg-neutral-800 text-neutral-400 border border-transparent hover:bg-neutral-700'
                  }`}
                  title="Cinematic Background (Requires Main Image)"
                >
                  <FilmIcon className="w-3.5 h-3.5" />
                  Cinematic
                </button>
              </div>
            </div>
            <textarea
              ref={promptRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={isCinematicMode ? "Describe the new cinematic background (e.g., cyberpunk city street at night)..." : "Describe what you want to generate or how to edit the image..."}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none h-24"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-neutral-400">Main Image (Optional, for Edit/Outpaint)</label>
            {mainImage ? (
              <div className="relative rounded-lg overflow-hidden border border-neutral-800 group">
                <img src={mainImage.data} alt="Main" className="w-full h-32 object-cover opacity-80" />
                <button onClick={() => setMainImage(null)} className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/80 rounded-md backdrop-blur-sm transition-colors">
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-neutral-800 rounded-lg hover:border-neutral-700 hover:bg-neutral-800/30 transition-colors cursor-pointer">
                <UploadIcon className="w-6 h-6 text-neutral-500 mb-2" />
                <span className="text-sm text-neutral-500">Upload Image</span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, setMainImage)} />
              </label>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-neutral-400">Subject References (Character Consistency)</label>
            <div className="grid grid-cols-3 gap-3">
              {refImages.map((img, idx) => (
                <div key={idx} className="relative rounded-lg overflow-hidden border border-neutral-800 group aspect-square">
                  <img src={img.data} alt={`Reference ${idx + 1}`} className="w-full h-full object-cover opacity-80" />
                  <button onClick={() => removeRefImage(idx)} className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-black/80 rounded-md backdrop-blur-sm transition-colors">
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {refImages.length < 4 && (
                <label className="flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed border-neutral-800 rounded-lg hover:border-neutral-700 hover:bg-neutral-800/30 transition-colors cursor-pointer">
                  <ImageIcon className="w-6 h-6 text-neutral-500 mb-2" />
                  <span className="text-xs text-neutral-500 text-center px-2">Add Person</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleAddRefImage} />
                </label>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-neutral-400">Aspect Ratio</label>
              <select 
                value={aspectRatio} 
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {ASPECT_RATIOS.map(ar => <option key={ar.value} value={ar.value}>{ar.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-neutral-400">Size</label>
              <select 
                value={imageSize} 
                onChange={(e) => setImageSize(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-neutral-400">Model</label>
            <select 
              value={model} 
              onChange={(e) => setModel(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2Icon className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Wand2Icon className="w-5 h-5" />
                Generate Image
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

      {/* Right Column: Result */}
      <div className="lg:col-span-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 h-full min-h-[600px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Result</h2>
            {resultImage && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const mimeType = resultImage.match(/data:(.*?);/)?.[1] || 'image/jpeg';
                    setMainImage({ data: resultImage, mimeType });
                    setPrompt('');
                    promptRef.current?.focus();
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 text-sm font-medium rounded-lg transition-colors"
                >
                  <Wand2Icon className="w-4 h-4" />
                  Prompt Change
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Export JPEG
                </button>
              </div>
            )}
          </div>
          <div className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 flex items-center justify-center overflow-hidden relative">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-4 text-neutral-500">
                <Loader2Icon className="w-8 h-8 animate-spin text-indigo-500" />
                <p>Applying magic...</p>
              </div>
            ) : resultImage ? (
              <img src={resultImage} alt="Generated result" className="w-full h-full object-contain" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-neutral-600">
                <ImageIcon className="w-12 h-12 opacity-50" />
                <p>Your generated image will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
