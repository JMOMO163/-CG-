import React, { useState, useRef, useEffect } from 'react';
import { 
  AppLanguage, 
  AspectRatio, 
  ImageResolution, 
  GenerationSettings, 
  GeneratedImage 
} from './types';
import { TRANSLATIONS, DEFAULT_SETTINGS } from './constants';
import { processGameCGGeneration } from './services/geminiService';
import { 
  IconSearch, 
  IconImage, 
  IconWand, 
  IconSettings, 
  IconDownload,
  IconUpload,
  IconCheck,
  IconLoader
} from './components/IconComponents';

const App: React.FC = () => {
  // State
  const [lang, setLang] = useState<AppLanguage>(AppLanguage.CN);
  const [activeTab, setActiveTab] = useState<'text' | 'image'>('text');
  const [prompt, setPrompt] = useState<string>('');
  const [settings, setSettings] = useState<GenerationSettings>(DEFAULT_SETTINGS);
  const [refImage, setRefImage] = useState<string | null>(null);
  const [refImageMime, setRefImageMime] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [steps, setSteps] = useState<{ [key: string]: 'pending' | 'loading' | 'complete' | 'error' }>({
    search: 'pending',
    analyze: 'pending',
    generate: 'pending'
  });

  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Strip prefix for API usage later, but keep full string for display
        // Standard FileReader result: data:image/png;base64,....
        const base64Data = base64String.split(',')[1];
        setRefImage(base64Data);
        setRefImageMime(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetSteps = () => {
    setSteps({
      search: 'pending',
      analyze: 'pending',
      generate: 'pending'
    });
  };

  const handleGenerate = async () => {
    if (!prompt && !refImage) return;

    setIsGenerating(true);
    resetSteps();

    try {
      const imageUrl = await processGameCGGeneration({
        prompt,
        referenceImage: refImage || undefined,
        referenceImageMimeType: refImageMime || undefined,
        settings
      }, (step, status) => {
        setSteps(prev => ({ ...prev, [step]: status }));
      });

      // Add to history
      const newImage: GeneratedImage = {
        url: imageUrl,
        prompt: prompt || "Image Reference Generation",
        timestamp: Date.now()
      };
      setHistory(prev => [newImage, ...prev]);

    } catch (error) {
      console.error(error);
      alert(t.errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  // UI Helper for Steps
  const renderStep = (key: string, label: string) => {
    const status = steps[key];
    let icon = <div className="w-2 h-2 rounded-full bg-slate-600" />;
    let color = "text-slate-500";

    if (status === 'loading') {
      icon = <IconLoader className="w-4 h-4 animate-spin text-blue-400" />;
      color = "text-blue-400 font-medium";
    } else if (status === 'complete') {
      icon = <IconCheck className="w-4 h-4 text-green-400" />;
      color = "text-green-400";
    } else if (status === 'error') {
      icon = <div className="w-2 h-2 rounded-full bg-red-500" />;
      color = "text-red-500";
    }

    return (
      <div className={`flex items-center gap-2 text-sm ${color} transition-all duration-300`}>
        {icon}
        <span>{label}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen font-sans bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      
      {/* Sidebar / Configuration Panel */}
      <aside className="w-full md:w-96 bg-slate-800 border-r border-slate-700 flex flex-col h-auto md:h-screen overflow-y-auto z-10">
        <div className="p-6 border-b border-slate-700">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              {t.appTitle}
            </h1>
            <button 
              onClick={() => setLang(l => l === AppLanguage.CN ? AppLanguage.EN : AppLanguage.CN)}
              className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
            >
              {t.langSwitch}
            </button>
          </div>
          <p className="text-slate-400 text-sm">{t.subtitle}</p>
        </div>

        <div className="p-6 space-y-8 flex-1">
          
          {/* Tabs */}
          <div className="flex bg-slate-900 rounded-lg p-1">
            <button 
              onClick={() => setActiveTab('text')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'text' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <IconWand className="w-4 h-4" />
              <span className="hidden sm:inline">{t.tabTextToImage}</span>
            </button>
            <button 
              onClick={() => setActiveTab('image')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'image' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <IconImage className="w-4 h-4" />
              <span className="hidden sm:inline">{t.tabImageToImage}</span>
            </button>
          </div>

          {/* Main Inputs */}
          <div className="space-y-4">
            
            {/* Prompt Area */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 flex justify-between">
                <span>Prompt</span>
                <span className="text-xs text-blue-400 flex items-center gap-1">
                   <IconSearch className="w-3 h-3" /> {t.searchEnabled}
                </span>
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t.promptPlaceholder}
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none transition-all placeholder:text-slate-600"
              />
            </div>

            {/* Image Upload Area (Conditionally visible or always visible if user wants hybrid) */}
            {(activeTab === 'image' || refImage) && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-sm font-medium text-slate-300 mb-2">{t.uploadLabel}</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-slate-700 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-slate-800/50 transition-all group relative overflow-hidden"
                >
                  {refImage ? (
                    <img 
                      src={`data:${refImageMime};base64,${refImage}`} 
                      alt="Reference" 
                      className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" 
                    />
                  ) : (
                    <div className="flex flex-col items-center text-slate-500 group-hover:text-blue-400">
                      <IconUpload className="w-8 h-8 mb-2" />
                      <span className="text-xs">{t.refImageDesc}</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*"
                  />
                  {refImage && (
                    <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-1 rounded text-xs text-white backdrop-blur-sm">
                      Click to change
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Settings */}
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 space-y-4">
              <div className="flex items-center gap-2 text-slate-300 mb-2">
                <IconSettings className="w-4 h-4" />
                <span className="text-sm font-bold">{t.settingsTitle}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-500 block mb-1">{t.ratioLabel}</label>
                  <select 
                    value={settings.aspectRatio}
                    onChange={(e) => setSettings(s => ({...s, aspectRatio: e.target.value as AspectRatio}))}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    {Object.values(AspectRatio).map(ratio => (
                      <option key={ratio} value={ratio}>{ratio}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 block mb-1">{t.resLabel}</label>
                  <select 
                    value={settings.resolution}
                    onChange={(e) => setSettings(s => ({...s, resolution: e.target.value as ImageResolution}))}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    {Object.values(ImageResolution).map(res => (
                      <option key={res} value={res}>{res}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || (!prompt && !refImage)}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <IconLoader className="w-5 h-5 animate-spin" />
                  {t.generating}
                </>
              ) : (
                <>
                  <IconWand className="w-5 h-5" />
                  {t.analyzeButton}
                </>
              )}
            </button>

            {/* Status Steps */}
            {isGenerating && (
              <div className="space-y-2 py-2 px-1">
                {renderStep('search', t.stepSearch)}
                {renderStep('analyze', t.stepAnalyze)}
                {renderStep('generate', t.stepGenerate)}
              </div>
            )}

          </div>
        </div>
      </aside>

      {/* Main Content / Gallery */}
      <main className="flex-1 bg-slate-900 p-6 md:p-10 flex flex-col items-center">
        
        {history.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-600 space-y-4">
             <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                <IconImage className="w-10 h-10 opacity-50" />
             </div>
             <p className="text-lg">{t.noHistory}</p>
             <p className="text-sm max-w-md text-center opacity-60">
               {lang === AppLanguage.CN 
                 ? "在左侧输入描述或上传图片，Gemini AI 将为您生成高质量的游戏CG。" 
                 : "Enter a description or upload an image on the left. Gemini AI will generate high-quality Game CG for you."}
             </p>
          </div>
        ) : (
          <div className="w-full max-w-5xl space-y-8">
            {/* Latest Image (Hero) */}
            <div className="bg-slate-800 rounded-2xl p-2 shadow-2xl border border-slate-700/50 relative group">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black flex items-center justify-center">
                <img 
                  src={history[0].url} 
                  alt="Generated Result" 
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-between items-end">
                  <div className="max-w-[70%]">
                    <p className="text-white text-sm line-clamp-2">{history[0].prompt}</p>
                  </div>
                  <a 
                    href={history[0].url} 
                    download={`game-cg-${history[0].timestamp}.png`}
                    className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-colors"
                  >
                    <IconDownload className="w-6 h-6" />
                  </a>
                </div>
              </div>
            </div>

            {/* History Grid */}
            {history.length > 1 && (
              <div className="space-y-4">
                 <h3 className="text-slate-400 font-medium flex items-center gap-2">
                   <IconCheck className="w-4 h-4" /> {t.historyTitle}
                 </h3>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {history.slice(1).map((item, idx) => (
                      <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-700/50 bg-slate-800 aspect-square">
                        <img src={item.url} alt="history" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                           <a 
                            href={item.url} 
                            download={`game-cg-${item.timestamp}.png`}
                            className="p-2 bg-white/20 rounded-full hover:bg-white/30 text-white"
                           >
                              <IconDownload className="w-4 h-4" />
                           </a>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;