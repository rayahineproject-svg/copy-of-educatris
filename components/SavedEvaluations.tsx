import React from 'react';
import { SavedEvaluation } from '../types';

interface SavedEvaluationsProps {
  evaluations: SavedEvaluation[];
  selectedIds: Set<string>;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
  onMerge: () => void;
}

const SavedEvaluations: React.FC<SavedEvaluationsProps> = ({ evaluations, selectedIds, onSelect, onDelete, onView, onMerge }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 h-full flex flex-col max-h-[85vh]">
      <h2 className="text-2xl font-semibold text-slate-800 border-b-2 border-indigo-200 pb-3 mb-4 flex-shrink-0">التقييمات المحفوظة</h2>
      
      <div className="flex-grow overflow-y-auto no-scrollbar pr-2 -mr-2 space-y-3">
        {evaluations.length === 0 ? (
          <div className="text-center text-slate-500 pt-16 h-full flex flex-col justify-center items-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
            <p className="mt-4">لا توجد تقييمات محفوظة بعد.</p>
          </div>
        ) : (
          evaluations.map(ev => (
            <div key={ev.id} className={`p-3 rounded-lg border transition-all ${selectedIds.has(ev.id) ? 'bg-indigo-50 border-indigo-300 shadow-sm' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-start">
                <input
                  type="checkbox"
                  checked={selectedIds.has(ev.id)}
                  onChange={() => onSelect(ev.id)}
                  className="mt-1 h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <div className="mr-3 flex-grow">
                  <p className="font-semibold text-slate-800">{ev.caregiverName}</p>
                  <p className="text-xs text-slate-500">{new Date(ev.date).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <div className="flex items-center space-x-1 space-x-reverse flex-shrink-0">
                   <button onClick={() => onView(ev.id)} className="p-1 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors" title="عرض التفاصيل"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg></button>
                  <button onClick={() => onDelete(ev.id)} className="p-1 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors" title="حذف"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200 flex-shrink-0">
        <button
          onClick={onMerge}
          disabled={selectedIds.size < 2}
          className="w-full flex items-center justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-md font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
        >
          دمج المحدد ({selectedIds.size})
        </button>
      </div>
    </div>
  );
};
export default SavedEvaluations;
