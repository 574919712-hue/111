
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import Sidebar from './components/Sidebar';
import ChartView from './components/ChartView';
import StitchLibrary from './components/StitchLibrary';
import { ViewMode, Pattern, Project, Section, RowData } from './types';
import { SAMPLE_PATTERN } from './data/patternData';

const App: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<ViewMode>(ViewMode.SECTIONS);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showProjects, setShowProjects] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const rowRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('knitflow_v3');
    if (saved) {
      setProjects(JSON.parse(saved));
    } else {
      const initial: Project = {
        id: 'p-' + Date.now(),
        pattern: SAMPLE_PATTERN,
        currentSectionId: SAMPLE_PATTERN.sections[0].id,
        currentRowIndex: 0,
        lastUpdated: Date.now()
      };
      setProjects([initial]);
    }
  }, []);

  const saveProjects = (newProjects: Project[]) => {
    setProjects(newProjects);
    localStorage.setItem('knitflow_v3', JSON.stringify(newProjects));
  };

  const currentProject = projects[activeProjectIndex];

  const activeSection = useMemo(() => {
    if (!currentProject) return null;
    return currentProject.pattern.sections.find(s => s.id === currentProject.currentSectionId) || currentProject.pattern.sections[0];
  }, [currentProject]);

  const projectProgress = useMemo(() => {
    if (!currentProject) return 0;
    const allSections = currentProject.pattern.sections;
    const totalRows = allSections.reduce((acc, s) => acc + s.rows.length, 0);
    
    let completedRowsCount = 0;
    for (const section of allSections) {
      if (section.id === currentProject.currentSectionId) {
        completedRowsCount += currentProject.currentRowIndex;
        break;
      }
      completedRowsCount += section.rows.length;
    }
    
    return totalRows > 0 ? Math.round((completedRowsCount / totalRows) * 100) : 0;
  }, [currentProject]);

  useEffect(() => {
    if (currentProject && activeView === ViewMode.SECTIONS) {
      const rowId = `row-${currentProject.currentRowIndex}`;
      const element = rowRefs.current[rowId];
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentProject?.currentRowIndex, currentProject?.currentSectionId, activeView]);

  const handleNextRow = () => {
    if (!currentProject || !activeSection) return;
    const newProjects = [...projects];
    const p = { ...newProjects[activeProjectIndex] };
    
    if (p.currentRowIndex < activeSection.rows.length - 1) {
      p.currentRowIndex += 1;
    } else {
      const currentIdx = p.pattern.sections.findIndex(s => s.id === p.currentSectionId);
      if (currentIdx < p.pattern.sections.length - 1) {
        p.currentSectionId = p.pattern.sections[currentIdx + 1].id;
        p.currentRowIndex = 0;
      }
    }
    p.lastUpdated = Date.now();
    newProjects[activeProjectIndex] = p;
    saveProjects(newProjects);
  };

  const handlePrevRow = () => {
    if (!currentProject || !activeSection) return;
    const newProjects = [...projects];
    const p = { ...newProjects[activeProjectIndex] };

    if (p.currentRowIndex > 0) {
      p.currentRowIndex -= 1;
    } else {
      const currentIdx = p.pattern.sections.findIndex(s => s.id === p.currentSectionId);
      if (currentIdx > 0) {
        const prevSec = p.pattern.sections[currentIdx - 1];
        p.currentSectionId = prevSec.id;
        p.currentRowIndex = prevSec.rows.length - 1;
      }
    }
    p.lastUpdated = Date.now();
    newProjects[activeProjectIndex] = p;
    saveProjects(newProjects);
  };

  const analyzePattern = async (fileData: string, mimeType: string) => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `你是一位专业的编织分析助手。请解析提供的图解，并严格按照以下 JSON 格式输出。
      
      特别要求：
      1. 必须将图解拆分为多个章节 (sections)。
      2. 每一行 (rows) 必须包含内容。
      3. 识别正反面 (isRS: boolean)。
      
      输出格式：
      {
        "name": "作品名称",
        "sections": [
          { "id": "sec_1", "title": "章节标题", "rows": [{ "id": 1, "text": "内容...", "isRS": true }] }
        ],
        "stitches": [],
        "charts": []
      }`;

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { mimeType: mimeType, data: fileData.split(',')[1] } },
            { text: prompt }
          ]
        },
        config: { responseMimeType: "application/json" }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      const parsed = JSON.parse(text);
      const newProject: Project = {
        id: 'ai-' + Date.now(),
        pattern: parsed,
        currentSectionId: parsed.sections[0].id,
        currentRowIndex: 0,
        lastUpdated: Date.now()
      };
      saveProjects([newProject, ...projects]);
      setActiveProjectIndex(0);
      setShowProjects(false);
    } catch (e) {
      console.error(e);
      alert("解析失败，请确保上传了清晰的文件。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!currentProject) return null;

  return (
    <div className="h-screen w-full bg-[#fff8f8] relative flex flex-col overflow-hidden">
      
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        activeView={activeView}
        setActiveView={setActiveView}
        pattern={currentProject.pattern}
        activeSectionId={currentProject.currentSectionId}
        setActiveSectionId={(id) => {
          const newProjects = [...projects];
          newProjects[activeProjectIndex].currentSectionId = id;
          newProjects[activeProjectIndex].currentRowIndex = 0;
          saveProjects(newProjects);
          setIsSidebarOpen(false);
        }}
      />

      <header className="bg-white/90 backdrop-blur-md border-b border-pink-100 h-24 pt-7 flex items-center justify-between px-6 sticky top-0 z-30 shrink-0">
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-pink-50 text-[#ff5c7c] rounded-2xl active:scale-95 transition-transform">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" strokeWidth="2.5" strokeLinecap="round"/></svg>
        </button>
        
        <div className="flex-1 px-4 text-center">
          <h1 className="text-base font-black text-slate-800 truncate leading-tight tracking-tight">
            {currentProject.pattern.name}
          </h1>
        </div>
        
        <button onClick={() => setShowProjects(true)} className="p-2 bg-pink-50 text-[#ff5c7c] rounded-2xl active:scale-95 transition-transform">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeWidth="2.5" strokeLinecap="round"/></svg>
        </button>
      </header>

      <main ref={scrollContainerRef} className="flex-1 overflow-y-auto no-scrollbar pb-52 px-4 pt-4">
        {activeView === ViewMode.SECTIONS && activeSection && (
          <div className="space-y-4">
            <div className="flex justify-between items-end px-1 mb-2">
              <h2 className="text-xl font-extrabold text-slate-800 leading-tight">{activeSection.title}</h2>
              <span className="text-[10px] font-black bg-pink-50 text-[#ff5c7c] px-3 py-1.5 rounded-2xl">
                {currentProject.currentRowIndex + 1} / {activeSection.rows.length}
              </span>
            </div>
            
            <div className="space-y-3.5">
              {activeSection.rows.map((row, idx) => {
                const isCompleted = idx < currentProject.currentRowIndex;
                const isCurrent = idx === currentProject.currentRowIndex;

                return (
                  <div 
                    key={idx}
                    ref={el => { rowRefs.current[`row-${idx}`] = el; }}
                    className={`p-5 rounded-[2rem] border-2 transition-all duration-500 relative overflow-hidden ${
                      isCurrent 
                        ? 'bg-white border-[#ff5c7c] highlight-row scale-[1.02] z-10' 
                        : isCompleted 
                        ? 'bg-pink-50/30 border-transparent opacity-40 grayscale-[0.6]' 
                        : 'bg-white border-pink-50 opacity-90'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-black
                        ${isCurrent ? 'bg-[#ff5c7c] text-white' : 'bg-pink-100 text-[#ff5c7c]'}
                      `}>
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <p className={`text-[15px] leading-relaxed ${isCurrent ? 'text-slate-800 font-bold' : 'text-slate-600 font-medium'}`}>
                          {row.text}
                        </p>
                        {row.isRS !== undefined && (
                          <div className={`inline-block mt-2 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${row.isRS ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                            {row.isRS ? '正面 RS' : '反面 WS'}
                          </div>
                        )}
                      </div>
                      {isCompleted && (
                        <div className="text-[#ff5c7c]">
                          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/></svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {activeSection.rows[currentProject.currentRowIndex]?.hasChartRef && (
              <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <div className="w-1 h-4 bg-[#ff5c7c] rounded-full"></div>
                  <h3 className="text-[10px] font-black text-pink-300 uppercase tracking-widest">关联图表</h3>
                </div>
                <ChartView 
                  chart={currentProject.pattern.charts.find(c => c.id === activeSection.rows[currentProject.currentRowIndex].hasChartRef) || currentProject.pattern.charts[0]}
                  currentRowInChart={activeSection.rows[currentProject.currentRowIndex].chartRow || 1}
                />
              </div>
            )}
          </div>
        )}

        {activeView === ViewMode.STITCHES && <div className="py-2"><StitchLibrary stitches={currentProject.pattern.stitches} /></div>}
        {activeView === ViewMode.CHARTS && <div className="py-2 space-y-6">{currentProject.pattern.charts.map(c => <ChartView key={c.id} chart={c} currentRowInChart={-1} />)}</div>}
      </main>

      <div className="absolute bottom-0 left-0 right-0 p-6 pb-12 bg-gradient-to-t from-[#fff8f8] via-[#fff8f8] to-transparent z-40 pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto">
          <div className="mb-4 bg-white/60 backdrop-blur px-4 py-3 rounded-2xl border border-pink-50">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[10px] font-black text-[#ff5c7c] uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1 h-1 bg-[#ff5c7c] rounded-full"></span>
                项目进度
              </span>
              <span className="text-[11px] font-black text-[#ff5c7c]">{projectProgress}%</span>
            </div>
            <div className="w-full h-2 bg-pink-100/50 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#ff5c7c] transition-all duration-700 ease-out rounded-full" 
                style={{ width: `${projectProgress}%` }}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handlePrevRow}
              className="w-14 h-14 bg-white border-2 border-pink-100 rounded-[1.25rem] flex items-center justify-center text-pink-300 active:scale-95 transition-all"
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <button 
              onClick={handleNextRow}
              className="flex-1 h-14 bg-[#ff5c7c] text-white font-black text-[15px] rounded-[1.25rem] flex items-center justify-center gap-3 active:scale-95 transition-all"
            >
              下一行
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>
      </div>

      {showProjects && (
        <div className="absolute inset-0 z-[120] flex items-end">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setShowProjects(false)}></div>
          <div className="bg-white w-full rounded-t-[2.5rem] p-7 pb-14 relative z-10 animate-in slide-in-from-bottom duration-300">
            <div className="w-10 h-1 bg-pink-50 rounded-full mx-auto mb-7"></div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800">编织笔记本</h3>
              <button onClick={() => setShowProjects(false)} className="bg-pink-50 p-2.5 rounded-2xl active:scale-95 transition-transform">
                <svg className="w-4 h-4 text-[#ff5c7c]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="3.5"/></svg>
              </button>
            </div>

            <div className="space-y-3.5 max-h-[250px] overflow-y-auto no-scrollbar mb-7">
              {projects.map((p, idx) => (
                <div 
                  key={p.id} 
                  onClick={() => { setActiveProjectIndex(idx); setShowProjects(false); }}
                  className={`p-5 rounded-[1.5rem] border-2 transition-all flex items-center gap-4 ${idx === activeProjectIndex ? 'border-pink-300 bg-pink-50/50' : 'border-pink-50 bg-pink-50/20'}`}
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-700 truncate text-sm">{p.pattern.name}</h4>
                    <p className="text-[9px] text-[#ff5c7c] font-black uppercase tracking-widest">{new Date(p.lastUpdated).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <label className="w-full h-16 bg-[#ff5c7c] text-white rounded-2xl flex items-center justify-center gap-3 font-black text-sm cursor-pointer active:scale-95 transition-all">
              <span>🌸</span>
              {isAnalyzing ? "正在识别..." : "扫描新图解 (PDF/图片)"}
              <input type="file" className="hidden" accept="application/pdf,image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => analyzePattern(reader.result as string, file.type);
                  reader.readAsDataURL(file);
                }
              }} />
            </label>
          </div>
        </div>
      )}

        {isAnalyzing && (
          <div className="absolute inset-0 z-[150] bg-white/95 backdrop-blur flex flex-col items-center justify-center p-8 text-center">
            <div className="relative mb-8">
              <div className="w-20 h-20 border-[4px] border-pink-50 rounded-full"></div>
              <div className="w-20 h-20 border-[4px] border-[#ff5c7c] border-t-transparent rounded-full animate-spin absolute top-0"></div>
              <div className="absolute inset-0 flex items-center justify-center text-2xl">💖</div>
            </div>
            <h2 className="text-xl font-black text-slate-800 mb-2">正在温柔解读...</h2>
            <p className="text-[#ff5c7c] text-[11px] font-bold leading-relaxed max-w-[200px]">
              Gemini 正在细心为您整理编织步骤，支持解析 PDF 与图片图解。
            </p>
          </div>
        )}

      </div>
    );
};

export default App;
