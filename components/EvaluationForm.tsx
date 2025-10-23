import React from 'react';
import { Criterion, Scores } from '../types';

interface EvaluationFormProps {
  criteria: Criterion[];
  caregiverName: string;
  setCaregiverName: (name: string) => void;
  scores: Scores;
  onScoreChange: (criterionId: string, score: number) => void;
  onSubmit: (e: React.FormEvent) => void;
  isFormComplete: boolean;
  isLoading: boolean;
  onEditCriteria: () => void;
}

const RatingSlider: React.FC<{
  criterionId: string;
  currentScore: number | undefined;
  onScoreChange: (criterionId: string, score: number) => void;
}> = ({ criterionId, currentScore, onScoreChange }) => {
  const score = currentScore ?? 0;
  return (
    <div className="flex-grow flex items-center gap-4 pl-4">
      <input
        type="range"
        min="0"
        max="5"
        step="1"
        value={score}
        onChange={(e) => onScoreChange(criterionId, parseInt(e.target.value, 10))}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
        id={`slider-${criterionId}`}
      />
      <div className="bg-indigo-100 text-indigo-700 font-bold text-lg rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0">
        {score}
      </div>
    </div>
  );
};

const EvaluationForm: React.FC<EvaluationFormProps> = ({
  criteria,
  caregiverName,
  setCaregiverName,
  scores,
  onScoreChange,
  onSubmit,
  isFormComplete,
  isLoading,
  onEditCriteria,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
       <div className="flex justify-between items-center border-b-2 border-indigo-200 pb-3 mb-6">
        <h2 className="text-2xl font-semibold text-slate-800">نموذج التقييم</h2>
        <button
          type="button"
          onClick={onEditCriteria}
          className="py-2 px-4 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-lg hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        >
          تعديل المحاور
        </button>
      </div>

      <div>
        <label htmlFor="caregiverName" className="block text-md font-medium text-slate-700">
          اسم المربية
        </label>
        <input
          type="text"
          id="caregiverName"
          value={caregiverName}
          onChange={(e) => setCaregiverName(e.target.value)}
          placeholder="أدخل اسم المربية هنا"
          className="mt-1 block w-full px-4 py-3 bg-white border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>

      <div className="space-y-4">
        {criteria.map(criterion => (
          <div key={criterion.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50 transition-all hover:shadow-md hover:border-indigo-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div className="mb-4 sm:mb-0 sm:w-2/5">
                <h4 className="font-semibold text-slate-800 text-lg">{criterion.name}</h4>
                <p className="text-sm text-slate-500">{criterion.description}</p>
              </div>
              <RatingSlider 
                criterionId={criterion.id} 
                currentScore={scores[criterion.id]} 
                onScoreChange={onScoreChange} 
              />
            </div>
          </div>
        ))}
         {criteria.length === 0 && (
          <div className="text-center py-8 px-4 border-2 border-dashed border-slate-300 rounded-lg">
            <p className="text-slate-500">لا توجد محاور تقييم.</p>
            <p className="text-slate-500 mt-1">يمكنك إضافة محاور جديدة بالضغط على زر "تعديل المحاور" أعلاه.</p>
          </div>
        )}
      </div>
      
      <button
        type="submit"
        disabled={!isFormComplete || isLoading}
        className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            جاري التحليل...
          </>
        ) : 'تحليل الأداء'}
      </button>
    </form>
  );
};

export default EvaluationForm;
