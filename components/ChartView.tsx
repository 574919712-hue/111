
import React from 'react';
import { Chart } from '../types';

interface ChartViewProps {
  chart: Chart;
  currentRowInChart: number;
}

const ChartView: React.FC<ChartViewProps> = ({ chart, currentRowInChart }) => {
  return (
    <div className="bg-white p-4 rounded-[2rem] border border-pink-100 overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xs font-black flex items-center text-slate-700 uppercase tracking-widest">
          {chart.name}
        </h3>
        {currentRowInChart > 0 && (
          <span className="bg-[#ff5c7c] text-white text-[9px] px-2.5 py-1 rounded-full font-black">
            第 {currentRowInChart} 行
          </span>
        )}
      </div>
      
      <div className="overflow-x-auto no-scrollbar rounded-2xl border border-pink-50">
        <table className="border-collapse text-[10px] min-w-full table-fixed">
          <tbody>
            {chart.rows.slice().reverse().map((row, rowIndex) => {
              const actualRowIndex = chart.maxRows - rowIndex;
              const isCurrent = actualRowIndex === currentRowInChart;
              const isPast = currentRowInChart > 0 && actualRowIndex < currentRowInChart;

              return (
                <tr 
                  key={actualRowIndex} 
                  className={`
                    ${isCurrent ? 'bg-pink-50/50' : ''}
                    ${isPast ? 'opacity-20' : ''}
                  `}
                >
                  <td className={`p-1.5 border border-pink-50 text-center font-black w-7 shrink-0 transition-colors
                    ${isCurrent ? 'bg-[#ff5c7c] text-white' : 'bg-pink-50/20 text-[#ff5c7c]'}
                  `}>
                    {actualRowIndex}
                  </td>
                  {row.map((cell, colIndex) => (
                    <td 
                      key={colIndex} 
                      className={`p-1.5 border border-pink-50 text-center w-7 h-7 leading-none transition-all
                        ${isCurrent ? 'text-[#ff5c7c] font-black scale-110 bg-white/40' : 'text-slate-400'}
                      `}
                    >
                      {cell.symbol === '.' ? '·' : cell.symbol}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ChartView;
