
import React, { useState } from 'react';
import { ViewMode, Pattern } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;
  pattern: Pattern;
  activeSectionId: string;
  setActiveSectionId: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  activeView, 
  setActiveView, 
  pattern,
  activeSectionId,
  setActiveSectionId
}) => {
  const [localTab, setLocalTab] = useState<ViewMode>(ViewMode.SECTIONS);

  return (
    <>
      {isOpen && (
        <div 
          className="absolute inset-0 bg-slate-900/10 backdrop-blur-sm z-[80] transition-opacity duration-300" 
          onClick={onClose} 
        />
      )}
      
      <div 
        className={`absolute top-0 left-0 h-full w-[85%] max-w-[320px] bg-white z-[90] transform transition-transform duration-500 ease-out border-r border-pink-50 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full p-6 pt-12 pb-10">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-black text-slate-800 tracking-tighter uppercase">章节与详情</h2>
            <button onClick={onClose} className="p-2 bg-pink-50 rounded-full active:scale-95 transition-transform text-[#ff5c7c]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M6 18L18 6M6 6l12 12" strokeWidth="3" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          <nav className="flex items-center bg-pink-50/50 p-1.5 rounded-2xl mb-8">
            {[
              { id: ViewMode.SECTIONS, label: '章节' },
              { id: ViewMode.STITCHES, label: '针法' },
              { id: ViewMode.CHARTS, label: '图表' }
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => setLocalTab(item.id)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all active:scale-[0.95] ${
                  localTab === item.id 
                    ? 'bg-white text-[#ff5c7c]' 
                    : 'text-pink-300 hover:text-pink-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex-1 overflow-y-auto no-scrollbar -mx-2 px-2">
            {localTab === ViewMode.SECTIONS && (
              <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-[9px] font-black text-pink-300 uppercase tracking-widest mb-3 px-2">快速跳转章节</p>
                {pattern.sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => {
                      setActiveView(ViewMode.SECTIONS);
                      setActiveSectionId(section.id);
                      onClose();
                    }}
                    className={`w-full text-left p-4 rounded-[1.25rem] transition-all flex items-center gap-3 active:scale-[0.98] ${
                      activeSectionId === section.id && activeView === ViewMode.SECTIONS
                        ? 'bg-pink-50 border border-pink-100 text-[#ff5c7c]' 
                        : 'hover:bg-pink-50/20 text-slate-600 border border-transparent'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full ${
                      activeSectionId === section.id && activeView === ViewMode.SECTIONS ? 'bg-[#ff5c7c] animate-pulse' : 'bg-pink-100'
                    }`}></div>
                    <span className="font-bold text-xs truncate">{section.title}</span>
                  </button>
                ))}
              </div>
            )}
            
            {localTab === ViewMode.STITCHES && (
              <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-[9px] font-black text-pink-300 uppercase tracking-widest mb-3 px-2">查看针法详解</p>
                {pattern.stitches.map((stitch) => (
                  <button
                    key={stitch.id}
                    onClick={() => {
                      setActiveView(ViewMode.STITCHES);
                      onClose();
                    }}
                    className="w-full text-left p-4 rounded-[1.25rem] bg-pink-50/20 border border-pink-50 hover:bg-pink-50/40 transition-all flex flex-col gap-1 active:scale-[0.98]"
                  >
                    <span className="font-bold text-xs text-slate-800">{stitch.name}</span>
                    <span className="text-[10px] text-[#ff5c7c] line-clamp-1 font-medium">{stitch.description}</span>
                  </button>
                ))}
              </div>
            )}

            {localTab === ViewMode.CHARTS && (
              <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-[9px] font-black text-pink-300 uppercase tracking-widest mb-3 px-2">查看编织图表</p>
                {pattern.charts.map((chart) => (
                  <button
                    key={chart.id}
                    onClick={() => {
                      setActiveView(ViewMode.CHARTS);
                      onClose();
                    }}
                    className="w-full text-left p-4 rounded-[1.25rem] bg-pink-50/20 border border-pink-50 hover:bg-pink-50/40 transition-all flex items-center justify-between active:scale-[0.98]"
                  >
                    <span className="font-bold text-xs text-slate-800">{chart.name}</span>
                    <span className="text-[9px] font-black text-[#ff5c7c] uppercase tracking-widest">查看</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-auto pt-6 border-t border-pink-50 flex flex-col items-center">
             <div className="text-[9px] font-black text-pink-200 uppercase tracking-widest mb-1">HEALING COMPANION</div>
             <p className="text-[8px] text-[#ff5c7c] font-bold tracking-tighter">PROJECT MANAGER v3.3</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
