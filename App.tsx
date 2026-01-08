import React, { useState, useCallback } from 'react';
import { Sparkles, Lightbulb, ImagePlus, RefreshCw, Download, Plus, ChevronRight, Wand2, Layout } from 'lucide-react';
import { generateScript, generatePanelImage } from './services/geminiService';
import { STYLES, GENRES, IDEAS } from './constants';
import type { StyleKey, GenreKey, Script, PanelData, StyleOption } from './types';
import ParticleBackground from './components/ParticleBackground';
import Loader from './components/Loader';

const Header = () => (
  <header className="sticky top-0 z-40 glassmorphism border-b border-slate-700/50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-cyan-500 to-violet-500 p-2 rounded-xl shadow-lg">
          <Wand2 className="text-white" size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-bold gradient-text">
            AI 웹툰 크리에이터 Pro
          </h1>
          <p className="text-sm text-slate-400">Powered by Gemini</p>
        </div>
      </div>
    </div>
  </header>
);

const StepIndicator = ({ step }: { step: number }) => (
  <div className="flex justify-center items-center gap-2 md:gap-4 my-8 md:my-12">
    {['설정', '대본', '생성'].map((label, i) => (
      <React.Fragment key={i}>
        <div className={`transition-all duration-500 ${step >= i + 1 ? 'opacity-100 scale-105' : 'opacity-50'}`}>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${
            step >= i + 1 ? 'bg-gradient-to-br from-cyan-500 to-violet-500 text-white shadow-lg' : 'bg-slate-700 text-slate-400'
          }`}>
            {i + 1}
          </div>
          <span className="text-xs text-slate-300 mt-2 block text-center">{label}</span>
        </div>
        {i < 2 && <ChevronRight className={`mt-[-1rem] text-slate-600 transition-opacity duration-500 ${step > i + 1 ? 'opacity-100' : 'opacity-40'}`} size={24} />}
      </React.Fragment>
    ))}
  </div>
);


const App: React.FC = () => {
  const [step, setStep] = useState(1);
  const [style, setStyle] = useState<StyleKey>('korean');
  const [genre, setGenre] = useState<GenreKey>('comedy');
  const [panelCount, setPanelCount] = useState<number>(4);
  const [theme, setTheme] = useState('');
  const [script, setScript] = useState<Script | null>(null);
  const [panels, setPanels] = useState<PanelData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showIdeas, setShowIdeas] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleGenerateScript = useCallback(async () => {
    if (!theme.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const generatedScript = await generateScript(theme, panelCount);
      setScript(generatedScript);
      setPanels(generatedScript.panels.map(p => ({ 
        ...p, 
        imageUrl: null,
        isGenerating: false,
      })));
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, [theme, panelCount]);

  const handleGenerateImage = useCallback(async (index: number) => {
    if (!script) return;
    
    setPanels(prev => prev.map((p, i) => i === index ? { ...p, isGenerating: true } : p));
    
    try {
      const selectedStyle = STYLES.find(s => s.key === style) as StyleOption;
      const imageUrl = await generatePanelImage(panels[index], script.characters, selectedStyle);
      setPanels(prev => prev.map((p, i) => i === index ? { ...p, imageUrl, isGenerating: false } : p));
    } catch (e) {
      console.error(e);
      setPanels(prev => prev.map((p, i) => i === index ? { ...p, isGenerating: false } : p));
    }
  }, [script, panels, style]);

  const handleGenerateAll = useCallback(() => {
    panels.forEach((_, i) => {
      setTimeout(() => handleGenerateImage(i), i * 1000); // Stagger requests
    });
  }, [panels, handleGenerateImage]);

  const resetState = () => {
    setStep(1);
    setTheme('');
    setScript(null);
    setPanels([]);
    setError(null);
    setShowIdeas(false);
  };

  const wrapText = useCallback((context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
    const words = text.split(' ');
    const lines: string[] = [];
    let line = '';

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            lines.push(line.trim());
            line = words[n] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line.trim());
    return lines;
  }, []);

  const handleDownload = useCallback(async () => {
    if (!script || panels.some(p => !p.imageUrl)) {
        alert("모든 패널이 생성되어야 다운로드할 수 있습니다.");
        return;
    }
    setIsDownloading(true);
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Canvas context could not be retrieved.');
        }

        const panelWidth = 800;
        const panelHeight = 600;
        const gap = 20;
        const titleHeight = 100;
        
        // Calculate grid dimensions (2 columns)
        const cols = 2;
        const rows = Math.ceil(panels.length / cols);

        canvas.width = panelWidth * cols + gap * (cols - 1);
        canvas.height = (panelHeight * rows) + (gap * (rows > 0 ? rows - 1 : 0)) + titleHeight;

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 40px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(script.title, canvas.width / 2, titleHeight / 2 + 15);

        const imagePromises = panels.map(p => {
            return new Promise<HTMLImageElement>((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.onload = () => resolve(img);
                img.onerror = (err) => reject(new Error(`Failed to load image: ${p.imageUrl}. Error: ${err}`));
                img.src = p.imageUrl!;
            });
        });

        const loadedImages = await Promise.all(imagePromises);

        // Calculate positions dynamically
        const positions = panels.map((_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            return {
                x: col * (panelWidth + gap),
                y: titleHeight + row * (panelHeight + gap)
            };
        });
        
        loadedImages.forEach((img, i) => {
            const pos = positions[i];
            ctx.drawImage(img, pos.x, pos.y, panelWidth, panelHeight);

            const dialogue = panels[i].dialogue;
            if (dialogue) {
                ctx.font = 'bold 20px sans-serif';
                ctx.textAlign = 'center';
                const textLines = wrapText(ctx, dialogue, panelWidth - 40);
                const textBlockHeight = textLines.length * 28 + 20;
                
                const rectY = pos.y + panelHeight - textBlockHeight - 10;
                
                ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
                const cornerRadius = 10;
                const rectX = pos.x + 10;
                const rectWidth = panelWidth - 20;
                ctx.beginPath();
                ctx.moveTo(rectX + cornerRadius, rectY);
                ctx.lineTo(rectX + rectWidth - cornerRadius, rectY);
                ctx.quadraticCurveTo(rectX + rectWidth, rectY, rectX + rectWidth, rectY + cornerRadius);
                ctx.lineTo(rectX + rectWidth, rectY + textBlockHeight - cornerRadius);
                ctx.quadraticCurveTo(rectX + rectWidth, rectY + textBlockHeight, rectX + rectWidth - cornerRadius, rectY + textBlockHeight);
                ctx.lineTo(rectX + cornerRadius, rectY + textBlockHeight);
                ctx.quadraticCurveTo(rectX, rectY + textBlockHeight, rectX, rectY + textBlockHeight - cornerRadius);
                ctx.lineTo(rectX, rectY + cornerRadius);
                ctx.quadraticCurveTo(rectX, rectY, rectX + cornerRadius, rectY);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = 'white';
                textLines.forEach((line, lineIndex) => {
                    ctx.fillText(line, pos.x + panelWidth / 2, rectY + 30 + (lineIndex * 28));
                });
            }
        });

        const link = document.createElement('a');
        link.download = `${script.title.replace(/ /g, '_') || 'webtoon'}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

    } catch (error) {
        console.error("Failed to download webtoon:", error);
        alert(`다운로드에 실패했습니다: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        setIsDownloading(false);
    }
  }, [panels, script, wrapText]);


  const renderContent = () => {
    if (isLoading && step === 1) {
      return <div className="flex justify-center items-center h-64"><Loader text={`${panelCount}컷 대본을 생성하고 있어요...`} /></div>;
    }

    switch (step) {
      case 1:
        return (
          <div className="space-y-8">
            <div>
              <label className="block font-semibold mb-3 text-lg flex items-center gap-2">
                <Sparkles size={20} className="text-cyan-400" /> 스타일
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {STYLES.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setStyle(s.key)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      style === s.key ? 'border-cyan-400 bg-cyan-400/10 scale-105 shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                    }`}
                  >
                    <div className="text-4xl">{s.emoji}</div>
                    <div className="text-sm mt-2 font-semibold">{s.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-semibold mb-3 text-lg">장르</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value as GenreKey)}
                  className="w-full p-4 bg-slate-800 border-2 border-slate-700 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all"
                >
                  {GENRES.map((g) => (
                    <option key={g.key} value={g.key}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-3 text-lg flex items-center gap-2">
                  <Layout size={20} className="text-cyan-400" /> 컷 수
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[4, 6, 8].map((num) => (
                    <button
                      key={num}
                      onClick={() => setPanelCount(num)}
                      className={`p-3 rounded-xl border-2 font-bold text-lg transition-all duration-200 ${
                        panelCount === num 
                          ? 'border-cyan-400 bg-cyan-400/10 text-white' 
                          : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      {num}컷
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="font-semibold text-lg flex items-center gap-2">
                   <Lightbulb size={20} className="text-cyan-400" /> 주제
                </label>
                <button
                  onClick={() => setShowIdeas(!showIdeas)}
                  className="text-cyan-400 flex items-center gap-1 text-sm font-medium hover:text-cyan-300 transition-colors"
                >
                  아이디어 제안
                </button>
              </div>
              <textarea
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="예: AI가 웹툰을 그려주는 세상"
                className="w-full p-4 bg-slate-800 border-2 border-slate-700 rounded-xl h-32 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none resize-none transition-all placeholder:text-slate-600"
              />
              {showIdeas && (
                <div className="mt-4 p-4 bg-slate-900/50 rounded-xl border border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {IDEAS.map((idea, i) => (
                    <button
                      key={i}
                      onClick={() => { setTheme(idea); setShowIdeas(false); }}
                      className="text-left p-3 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-sm text-slate-300"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {error && <p className="text-red-400 text-center bg-red-400/10 p-3 rounded-lg border border-red-400/20">{error}</p>}

            <button
              onClick={handleGenerateScript}
              disabled={!theme || isLoading}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] hover:shadow-lg shadow-cyan-500/20"
            >
              대본 생성하기
            </button>
          </div>
        );
      case 2:
        return script && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-3xl font-bold text-center gradient-text">{script.title}</h2>
            <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
              <p className="font-semibold mb-3 text-cyan-400">등장인물</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {script.characters.map(c => (
                  <div key={c.name} className="flex gap-2">
                    <span className="font-bold text-white">{c.name}:</span>
                    <span className="text-slate-300">{c.desc}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              {panels.map((panel) => (
                <div key={panel.num} className="p-4 border-2 border-slate-700 rounded-xl bg-slate-800 flex gap-4 items-start hover:border-slate-600 transition-colors">
                  <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-violet-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0 shadow-lg">
                    {panel.num}
                  </div>
                  <div>
                    <div className="text-sm text-slate-400 italic mb-1">Scene: "{panel.scene}"</div>
                    <div className="font-medium text-slate-100">{panel.dialogue}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border-2 border-slate-600 text-slate-300 rounded-xl font-bold hover:bg-slate-700 transition-colors"
              >
                이전
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded-xl font-bold transition-transform hover:scale-105 shadow-lg"
              >
                웹툰 생성하기
              </button>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
              <h2 className="text-3xl font-bold text-center gradient-text">{script?.title}</h2>
              <button
                onClick={handleGenerateAll}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded-xl font-bold flex items-center gap-2 transition-transform hover:scale-105 shadow-lg"
              >
                <Sparkles size={20} />
                모두 생성
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {panels.map((panel, i) => (
                <div key={i} className="glassmorphism rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg text-cyan-400">패널 {panel.num}</span>
                    {panel.imageUrl && !panel.isGenerating && (
                      <button onClick={() => handleGenerateImage(i)} className="text-slate-400 hover:text-cyan-400 transition-colors p-2 hover:bg-slate-800 rounded-lg">
                        <RefreshCw size={18} />
                      </button>
                    )}
                  </div>

                  <div className="relative bg-slate-900 rounded-lg aspect-[4/3] flex items-center justify-center overflow-hidden border border-slate-700/50">
                    {panel.isGenerating ? (
                      <Loader text="그리는 중..." />
                    ) : !panel.imageUrl ? (
                      <button
                        onClick={() => handleGenerateImage(i)}
                        className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 hover:text-cyan-400 hover:bg-slate-800/50 transition-all group"
                      >
                        <ImagePlus size={48} className="mb-2 group-hover:scale-110 transition-transform" />
                        <span className="text-sm font-semibold">이미지 생성</span>
                      </button>
                    ) : (
                      <>
                        <img src={panel.imageUrl} alt={`Panel ${panel.num}`} className="w-full h-full object-cover" />
                        {panel.dialogue && (
                          <div 
                              className="absolute bottom-2 left-2 right-2 p-3 rounded-lg text-center text-sm font-semibold text-white pointer-events-none border border-white/10"
                              style={{ 
                                  backgroundColor: 'rgba(0, 0, 0, 0.7)', 
                                  backdropFilter: 'blur(4px)',
                                  WebkitBackdropFilter: 'blur(4px)'
                              }}
                          >
                              {panel.dialogue}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {panels.every(p => p.imageUrl) && (
              <div className="mt-8 space-y-4">
                <button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="w-full py-4 bg-cyan-600 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-transform hover:scale-105 disabled:bg-cyan-800 disabled:cursor-wait shadow-lg shadow-cyan-900/20"
                >
                  {isDownloading ? (
                    <>
                      <RefreshCw size={20} className="animate-spin" />
                      <span>다운로드 중...</span>
                    </>
                  ) : (
                    <>
                      <Download size={20} />
                      <span>전체 다운로드 ({panelCount}컷)</span>
                    </>
                  )}
                </button>
                <button
                  onClick={resetState}
                  className="w-full py-4 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-transform hover:scale-105 shadow-lg"
                >
                  <Plus size={20} />
                  새 웹툰 만들기
                </button>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 font-sans relative z-10">
      <ParticleBackground />
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <StepIndicator step={step} />
        <div className="glassmorphism rounded-2xl p-6 md:p-8 shadow-2xl animate-slideUp">
          {renderContent()}
        </div>
      </main>
      <footer className="text-center py-8 text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} AI Webtoon Creator Pro. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;