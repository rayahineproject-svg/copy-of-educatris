import React from 'react';
import { Analysis } from '../types';

interface AnalysisResultProps {
  analysis: Analysis;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis }) => {
  return (
    <div className="space-y-6 text-right w-full">
      <div className="bg-white p-5 rounded-xl shadow-md border border-slate-200 transition-all hover:shadow-xl animate-fade-in-delay-1">
        <div className="flex items-center justify-start mb-3">
          <span className="text-3xl ml-3">✅</span>
          <h3 className="text-xl font-bold text-green-700">نقاط القوة</h3>
        </div>
        <ul className="list-disc list-inside space-y-2 text-slate-700 pr-4">
          {analysis.strengths.map((strength, index) => (
            <li key={index}>{strength}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-md border border-slate-200 transition-all hover:shadow-xl animate-fade-in-delay-2">
        <div className="flex items-center justify-start mb-3">
          <span className="text-3xl ml-3">🔍</span>
          <h3 className="text-xl font-bold text-amber-700">مجالات التحسين</h3>
        </div>
        <ul className="list-disc list-inside space-y-2 text-slate-700 pr-4">
          {analysis.weaknesses.map((weakness, index) => (
            <li key={index}>{weakness}</li>
          ))}
        </ul>
      </div>

      <div className="bg-white p-5 rounded-xl shadow-md border border-slate-200 transition-all hover:shadow-xl animate-fade-in-delay-3">
        <div className="flex items-center justify-start mb-3">
          <span className="text-3xl ml-3">📜</span>
          <h3 className="text-xl font-bold text-indigo-700">التحليل الشامل</h3>
        </div>
        <p className="text-slate-700 leading-relaxed">
          {analysis.summary}
        </p>
      </div>
    </div>
  );
};

export default AnalysisResult;
