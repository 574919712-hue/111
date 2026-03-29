
import React from 'react';
import { Stitch } from '../types';

interface StitchLibraryProps {
  stitches: Stitch[];
}

const StitchLibrary: React.FC<StitchLibraryProps> = ({ stitches }) => {
  return (
    <div className="space-y-6">
      <div className="bg-[#ff5c7c] rounded-3xl p-7 text-white overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-2xl font-black mb-1">针法详解</h2>
          <p className="text-[11px] font-bold opacity-80 uppercase tracking-widest">在这里学习每一个细节</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {stitches.map((stitch) => (
          <div key={stitch.id} className="bg-white p-5 rounded-[2rem] border border-pink-50 flex gap-4 transition-all">
            <div className="w-16 h-16 bg-pink-50 text-[#ff5c7c] rounded-2xl flex items-center justify-center text-xl">针</div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1 gap-2">
                <h4 className="font-bold text-slate-800 text-sm truncate">{stitch.name}</h4>
                {stitch.symbol && (
                  <span className="bg-pink-50 px-2 py-0.5 rounded-lg text-[10px] font-black text-[#ff5c7c] shrink-0">
                    {stitch.symbol}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium line-clamp-2">{stitch.description}</p>
              <button className="mt-2 text-[10px] font-black text-[#ff5c7c] hover:text-pink-500 flex items-center uppercase tracking-widest">
                查看教程
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StitchLibrary;
