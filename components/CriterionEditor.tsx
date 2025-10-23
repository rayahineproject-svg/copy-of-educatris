import React, { useState } from 'react';
import { Criterion } from '../types';

interface CriterionEditorProps {
  criteria: Criterion[];
  onAdd: (name: string, description: string) => void;
  onUpdate: (id: string, name: string, description: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const CriterionEditor: React.FC<CriterionEditorProps> = ({ criteria, onAdd, onUpdate, onDelete, onClose }) => {
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleAdd = () => {
    if (newName.trim() && newDesc.trim()) {
      onAdd(newName, newDesc);
      setNewName('');
      setNewDesc('');
    }
  };
  
  const startEdit = (criterion: Criterion) => {
    setEditingId(criterion.id);
    setEditName(criterion.name);
    setEditDesc(criterion.description);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditDesc('');
  };

  const handleUpdate = () => {
    if (editingId && editName.trim() && editDesc.trim()) {
      onUpdate(editingId, editName, editDesc);
      cancelEdit();
    }
  };

  const handleDownload = () => {
    const dataStr = JSON.stringify(criteria, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'evaluation-template.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Add New Criterion Form */}
      <div className="p-4 border border-indigo-200 rounded-lg bg-indigo-50">
        <h3 className="font-semibold text-lg text-slate-800 mb-3">إضافة محور جديد</h3>
        <div className="space-y-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="اسم المحور"
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="وصف مختصر للمحور"
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          />
          <button onClick={handleAdd} className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 disabled:bg-slate-400" disabled={!newName.trim() || !newDesc.trim()}>
            إضافة
          </button>
        </div>
      </div>

      {/* Existing Criteria List */}
      <div className="space-y-3">
        <h3 className="font-semibold text-lg text-slate-800 mb-2">المحاور الحالية</h3>
        {criteria.map((c) => (
          <div key={c.id} className="p-3 border border-slate-200 rounded-lg hover:bg-slate-50">
            {editingId === c.id ? (
              <div className="space-y-2">
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-2 py-1 border border-slate-300 rounded-md" />
                <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} className="w-full px-2 py-1 border border-slate-300 rounded-md" />
                <div className="flex items-center space-x-2 space-x-reverse">
                  <button onClick={handleUpdate} className="py-1 px-3 bg-green-500 text-white text-sm rounded-md hover:bg-green-600">حفظ</button>
                  <button onClick={cancelEdit} className="py-1 px-3 bg-slate-400 text-white text-sm rounded-md hover:bg-slate-500">إلغاء</button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-slate-700">{c.name}</p>
                  <p className="text-sm text-slate-500">{c.description}</p>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <button onClick={() => startEdit(c)} className="text-blue-600 hover:text-blue-800" title="تعديل">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => onDelete(c.id)} className="text-red-600 hover:text-red-800" title="حذف">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {criteria.length === 0 && <p className="text-center text-slate-500 py-4">لا توجد محاور. أضف محوراً جديداً للبدء.</p>}
      </div>
       <footer className="flex justify-between items-center pt-4 border-t border-slate-200">
        <button
          onClick={handleDownload}
          className="py-2 px-4 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-lg hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        >
          تحميل النموذج (JSON)
        </button>
        <button onClick={onClose} className="py-2 px-5 bg-slate-200 text-slate-700 font-semibold rounded-md hover:bg-slate-300">
          تم
        </button>
      </footer>
    </div>
  );
};

export default CriterionEditor;
