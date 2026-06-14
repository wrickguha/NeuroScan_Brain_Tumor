import React from 'react';

export const CardSkeleton = ({ count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-4 w-1/3 bg-slate-200 rounded"></div>
            <div className="h-8 w-8 bg-slate-200 rounded-lg"></div>
          </div>
          <div className="h-8 w-1/2 bg-slate-200 rounded"></div>
          <div className="h-3 w-3/4 bg-slate-100 rounded"></div>
        </div>
      ))}
    </>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-pulse">
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between">
        <div className="h-5 w-48 bg-slate-200 rounded"></div>
        <div className="h-8 w-32 bg-slate-200 rounded-lg"></div>
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-6 py-4 flex items-center justify-between">
            {Array.from({ length: cols }).map((_, colIndex) => (
              <div 
                key={colIndex} 
                className={`h-4 bg-slate-200 rounded ${
                  colIndex === 0 ? 'w-28' : colIndex === 1 ? 'w-20' : colIndex === 2 ? 'w-24' : 'w-16'
                }`}
              ></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReportSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-8 animate-pulse">
      <div className="flex justify-between items-start border-b border-slate-200 pb-6">
        <div className="space-y-3">
          <div className="h-6 w-48 bg-slate-200 rounded"></div>
          <div className="h-4 w-32 bg-slate-100 rounded"></div>
        </div>
        <div className="h-12 w-12 bg-slate-200 rounded-lg"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="h-4 w-24 bg-slate-200 rounded"></div>
          <div className="h-10 w-full bg-slate-100 rounded-lg"></div>
          <div className="h-10 w-full bg-slate-100 rounded-lg"></div>
        </div>
        <div className="h-48 w-full bg-slate-200 rounded-xl"></div>
      </div>
      <div className="space-y-3">
        <div className="h-4 w-32 bg-slate-200 rounded"></div>
        <div className="h-4 w-full bg-slate-150 rounded"></div>
        <div className="h-4 w-full bg-slate-150 rounded"></div>
        <div className="h-4 w-5/6 bg-slate-150 rounded"></div>
      </div>
    </div>
  );
};

export const ChatSkeleton = () => {
  return (
    <div className="space-y-4 p-4 animate-pulse">
      <div className="flex space-x-3 max-w-[70%]">
        <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0"></div>
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-lg w-48"></div>
          <div className="h-6 bg-slate-200 rounded-lg w-32"></div>
        </div>
      </div>
      <div className="flex space-x-3 max-w-[70%] ml-auto justify-end">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-lg w-40"></div>
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0"></div>
      </div>
    </div>
  );
};
