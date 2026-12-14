
import React, { useState, useEffect } from 'react';
import { GrammarExplanation } from '../types';
import { getCompletionMotivation } from '../services/geminiService';

interface GrammarViewProps {
  data: GrammarExplanation;
  topicTitle: string;
}

const GrammarView: React.FC<GrammarViewProps> = ({ data, topicTitle }) => {
  const [motivation, setMotivation] = useState<string>('');

  useEffect(() => {
    const fetchMotivation = async () => {
      try {
        const msg = await getCompletionMotivation();
        setMotivation(msg);
      } catch (e) {
        console.error("Failed to fetch motivation", e);
      }
    };
    fetchMotivation();
  }, [topicTitle]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">{topicTitle}</h2>
        <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
          <p className="text-lg text-indigo-900 leading-relaxed font-medium">
            {data.summary}
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
            <span className="bg-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
            Cách sử dụng
          </h3>
          <ul className="space-y-3">
            {data.usage.map((use, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span className="text-slate-700 leading-relaxed">{use}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-slate-800 mb-4">
            <span className="bg-green-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
            Ví dụ minh họa
          </h3>
          <div className="space-y-4">
            {data.examples.map((ex, idx) => (
              <div key={idx} className="bg-white p-4 rounded-xl border-l-4 border-green-500 shadow-sm border border-slate-100">
                <p className="text-lg font-bold text-slate-900 mb-1">{ex.en}</p>
                <p className="text-slate-600 italic">{ex.vi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-red-50 p-6 rounded-2xl border border-red-100">
          <h4 className="flex items-center gap-2 text-red-800 font-bold mb-3 uppercase text-xs tracking-widest">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Lỗi thường gặp
          </h4>
          <p className="text-red-900 font-medium leading-relaxed">{data.common_mistake}</p>
        </div>

        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
          <h4 className="flex items-center gap-2 text-amber-800 font-bold mb-3 uppercase text-xs tracking-widest">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.477.859h4z" />
            </svg>
            Mẹo nhỏ
          </h4>
          <p className="text-amber-900 font-medium leading-relaxed">{data.quick_tip}</p>
        </div>
      </section>

      {motivation && (
        <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 flex items-center gap-4 animate-in slide-in-from-top-2">
          <div className="bg-indigo-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Lời khen dành cho bạn</p>
            <p className="text-slate-800 font-bold text-lg leading-tight">{motivation}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrammarView;
