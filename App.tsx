
import React, { useState, useMemo, useEffect } from 'react';
import { EVALUATION_CRITERIA } from './constants';
import { generatePerformanceAnalysis } from './services/geminiService';
import { Scores, Analysis, Criterion, SavedEvaluation } from './types';
import EvaluationForm from './components/EvaluationForm';
import PerformanceCompass from './components/PerformanceCompass';
import AnalysisResult from './components/AnalysisResult';
import LoadingSpinner from './components/LoadingSpinner';
import Modal from './components/Modal';
import CriterionEditor from './components/CriterionEditor';
import SavedEvaluations from './components/SavedEvaluations';

const App: React.FC = () => {
  const [caregiverName, setCaregiverName] = useState<string>('');
  const [scores, setScores] = useState<Scores>({});
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [savedEvaluations, setSavedEvaluations] = useState<SavedEvaluation[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isMergedResult, setIsMergedResult] = useState<boolean>(false);

  useEffect(() => {
    try {
      const storedCriteria = localStorage.getItem('evaluationCriteria');
      if (storedCriteria && JSON.parse(storedCriteria).length > 0) {
        setCriteria(JSON.parse(storedCriteria));
      } else {
        setCriteria(EVALUATION_CRITERIA);
        localStorage.setItem('evaluationCriteria', JSON.stringify(EVALUATION_CRITERIA));
      }
    } catch (error) {
        console.error("Failed to parse criteria from localStorage", error);
        setCriteria(EVALUATION_CRITERIA);
    }
    
    try {
      const storedEvals = localStorage.getItem('savedEvaluations');
      if (storedEvals) {
        setSavedEvaluations(JSON.parse(storedEvals));
      }
    } catch (e) {
      console.error("Failed to load saved evaluations", e);
    }
  }, []);

  const handleScoreChange = (criterionId: string, score: number) => {
    setScores(prevScores => ({
      ...prevScores,
      [criterionId]: score,
    }));
  };
  
  const handleAddCriterion = (name: string, description: string) => {
    const newCriterion: Criterion = {
        id: `criterion_${Date.now()}`,
        name,
        description,
    };
    const updatedCriteria = [...criteria, newCriterion];
    setCriteria(updatedCriteria);
    localStorage.setItem('evaluationCriteria', JSON.stringify(updatedCriteria));
  };

  const handleUpdateCriterion = (id: string, name: string, description: string) => {
      const updatedCriteria = criteria.map(c => c.id === id ? { ...c, name, description } : c);
      setCriteria(updatedCriteria);
      localStorage.setItem('evaluationCriteria', JSON.stringify(updatedCriteria));
  };

  const handleDeleteCriterion = (id: string) => {
      const updatedCriteria = criteria.filter(c => c.id !== id);
      setCriteria(updatedCriteria);
      localStorage.setItem('evaluationCriteria', JSON.stringify(updatedCriteria));
      setScores(prevScores => {
          const newScores = { ...prevScores };
          delete newScores[id];
          return newScores;
      });
  };

  const isFormComplete = useMemo(() => {
    return caregiverName.trim() !== '' && Object.keys(scores).length === criteria.length && criteria.length > 0;
  }, [scores, caregiverName, criteria]);

  const resetForm = () => {
    setCaregiverName('');
    setScores({});
    setAnalysis(null);
    setError(null);
    setIsMergedResult(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormComplete) return;

    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setIsMergedResult(false);

    try {
      const criteriaMap = new Map(criteria.map(c => [c.id, c.name]));
      const scoresWithNames = Object.fromEntries(
        Object.entries(scores).map(([id, score]) => [criteriaMap.get(id) || id, score])
      ) as Scores;
      
      const result = await generatePerformanceAnalysis(caregiverName, scoresWithNames);
      setAnalysis(result);
    } catch (err) {
      setError('حدث خطأ أثناء تحليل الأداء. يرجى المحاولة مرة أخرى.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveEvaluation = () => {
    if (!analysis || isMergedResult) return;
    const newEvaluation: SavedEvaluation = {
        id: `eval_${Date.now()}`,
        caregiverName,
        scores,
        analysis,
        date: new Date().toISOString(),
    };
    const updatedEvals = [newEvaluation, ...savedEvaluations];
    setSavedEvaluations(updatedEvals);
    localStorage.setItem('savedEvaluations', JSON.stringify(updatedEvals));
    resetForm();
  };

  const handleDeleteEvaluation = (id: string) => {
    const updated = savedEvaluations.filter(ev => ev.id !== id);
    setSavedEvaluations(updated);
    localStorage.setItem('savedEvaluations', JSON.stringify(updated));
    setSelectedIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
    });
  };

  const handleSelectEvaluation = (id: string) => {
    setSelectedIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        return newSet;
    });
  };

  const handleViewEvaluation = (id: string) => {
    const evaluation = savedEvaluations.find(ev => ev.id === id);
    if (evaluation) {
        setCaregiverName(evaluation.caregiverName);
        setScores(evaluation.scores);
        setAnalysis(evaluation.analysis);
        setError(null);
        setIsLoading(false);
        setIsMergedResult(false);
    }
  };

  const handleMergeEvaluations = async () => {
      if (selectedIds.size < 2) return;
      
      const selectedEvals = savedEvaluations.filter(ev => selectedIds.has(ev.id));
      
      const scoreSum: { [key: string]: number } = {};
      const scoreCount: { [key: string]: number } = {};

      selectedEvals.forEach(ev => {
          Object.entries(ev.scores).forEach(([critId, score]) => {
              scoreSum[critId] = (scoreSum[critId] || 0) + Number(score);
              scoreCount[critId] = (scoreCount[critId] || 0) + 1;
          });
      });

      const averageScores: Scores = {};
      Object.keys(scoreSum).forEach(critId => {
          averageScores[critId] = scoreSum[critId] / scoreCount[critId];
      });

      setIsLoading(true);
      setError(null);
      setAnalysis(null);

      try {
          const criteriaMap = new Map(criteria.map(c => [c.id, c.name]));
          const scoresWithNames = Object.fromEntries(
              Object.entries(averageScores).map(([id, score]) => [criteriaMap.get(id) || id, parseFloat(score.toFixed(2))])
          ) as Scores;
          
          const caregiverMergeName = `دمج لـ ${selectedEvals.length} تقييمات`;
          const result = await generatePerformanceAnalysis(caregiverMergeName, scoresWithNames);
          
          setAnalysis(result);
          setScores(averageScores);
          setCaregiverName(caregiverMergeName);
          setIsMergedResult(true);

      } catch (err) {
          setError('حدث خطأ أثناء دمج التقييمات.');
          console.error(err);
      } finally {
          setIsLoading(false);
          setSelectedIds(new Set());
      }
  };


  const chartData = useMemo(() => {
    return criteria.map((criterion: Criterion) => ({
      subject: criterion.name,
      score: scores[criterion.id] || 0,
      fullMark: 5,
    }));
  }, [scores, criteria]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-50 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-screen-2xl mx-auto">
        <header className="text-center mb-10">
           <div className="inline-block bg-white p-4 rounded-full shadow-md mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-indigo-700">بوصلة أداء المربية في مركز رياحين</h1>
          <p className="mt-3 text-lg text-slate-600">أداة تقييم وتحليل أداء مربيات ذوي الاحتياجات الخاصة</p>
        </header>
        
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-3 lg:sticky top-8">
            <SavedEvaluations 
                evaluations={savedEvaluations}
                selectedIds={selectedIds}
                onSelect={handleSelectEvaluation}
                onDelete={handleDeleteEvaluation}
                onView={handleViewEvaluation}
                onMerge={handleMergeEvaluations}
            />
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
              <EvaluationForm
                criteria={criteria}
                caregiverName={caregiverName}
                setCaregiverName={setCaregiverName}
                scores={scores}
                onScoreChange={handleScoreChange}
                onSubmit={handleSubmit}
                isFormComplete={isFormComplete}
                isLoading={isLoading}
                onEditCriteria={() => setIsEditorOpen(true)}
              />
            </div>
          </div>
          
          <div className="lg:col-span-4 lg:sticky top-8">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 flex flex-col justify-center items-center min-h-[500px]">
               {isLoading && <LoadingSpinner />}
              {error && <div className="text-center text-red-600 bg-red-100 p-4 rounded-lg animate-fade-in">{error}</div>}
              {analysis && !isLoading && (
                <div className="w-full space-y-6">
                   <div className="flex justify-between items-center border-b pb-3">
                     <h3 className="text-xl font-bold text-slate-700">{isMergedResult ? 'نتيجة الدمج' : `تحليل: ${caregiverName}`}</h3>
                     {!isMergedResult && (
                        <button onClick={handleSaveEvaluation} className="py-2 px-4 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors">
                          حفظ التقييم
                        </button>
                     )}
                   </div>
                  <PerformanceCompass data={chartData} />
                  <AnalysisResult analysis={analysis} />
                </div>
              )}
              {!isLoading && !error && !analysis && (
                <div className="text-center text-slate-500 animate-fade-in p-8">
                  <svg className="mx-auto h-24 w-24 text-indigo-200" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="mt-4 text-xl font-semibold text-slate-700">في انتظار البيانات</h3>
                  <p className="mt-2 text-slate-500">النتائج ستظهر هنا بعد إكمال التقييم والضغط على زر "تحليل الأداء".</p>
                </div>
              )}
            </div>
          </div>

        </main>
      </div>
      <Modal title="تعديل محاور التقييم" isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)}>
        <CriterionEditor
          criteria={criteria}
          onAdd={handleAddCriterion}
          onUpdate={handleUpdateCriterion}
          onDelete={handleDeleteCriterion}
          onClose={() => setIsEditorOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default App;
