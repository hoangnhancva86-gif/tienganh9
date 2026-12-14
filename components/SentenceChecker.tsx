
import React, { useState, useRef } from 'react';
import { CorrectionResult } from '../types';
import { correctSentence } from '../services/geminiService';

// Giới hạn lượt check mỗi ngày
const DAILY_LIMIT = 20;
const getDailyKey = () => `sentenceChecker_${new Date().toISOString().slice(0, 10)}`;
const getDailyCount = (): number => {
  try { return parseInt(localStorage.getItem(getDailyKey()) || '0', 10); } catch { return 0; }
};
const incrementDailyCount = () => {
  try { localStorage.setItem(getDailyKey(), String(getDailyCount() + 1)); } catch { }
};

const SentenceChecker: React.FC = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<CorrectionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dailyUsed, setDailyUsed] = useState(getDailyCount());

  // Session cache: tránh gọi API lại cho cùng một câu
  const cacheRef = useRef<Map<string, CorrectionResult>>(new Map());
  // Cooldown: ngăn nhấn liên tục
  const lastCheckRef = useRef<number>(0);

  const handleCheck = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    // Cooldown 3 giây
    const now = Date.now();
    if (now - lastCheckRef.current < 3000) return;
    lastCheckRef.current = now;

    // Kiểm tra giới hạn ngày
    if (getDailyCount() >= DAILY_LIMIT) {
      setError(`Bạn đã dùng hết ${DAILY_LIMIT} lượt kiểm tra hôm nay. Hãy quay lại vào ngày mai nhé! 💪`);
      return;
    }

    // Kiểm tra session cache
    const cacheKey = trimmed.toLowerCase();
    if (cacheRef.current.has(cacheKey)) {
      setResult(cacheRef.current.get(cacheKey)!);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await correctSentence(trimmed);
      setResult(data);
      // Lưu cache + tăng counter
      cacheRef.current.set(cacheKey, data);
      incrementDailyCount();
      setDailyUsed(getDailyCount());
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra.');
    } finally {
      setIsLoading(false);
    }
  };

  const remaining = DAILY_LIMIT - dailyUsed;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-slate-900">Check My Sentence</h2>
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${remaining > 5 ? 'bg-green-50 text-green-700' : remaining > 0 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
            Còn {remaining}/{DAILY_LIMIT} lượt
          </span>
        </div>
        <p className="text-slate-500 mb-6">Viết một câu tiếng Anh bất kỳ, mình sẽ giúp bạn kiểm tra nhé!</p>

        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ví dụ: I wish I am tall..."
            className="w-full p-4 pr-12 rounded-2xl border-2 border-slate-100 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all min-h-[120px] text-lg resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleCheck();
            }}
          />
          <button
            onClick={handleCheck}
            disabled={isLoading || !input.trim() || remaining <= 0}
            className="absolute bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white p-3 rounded-xl transition-colors shadow-lg shadow-indigo-100"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-400">Mẹo: Nhấn Ctrl + Enter để kiểm tra nhanh</p>
      </div>

      {error && (
        <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}

      {result && !isLoading && (
        <div className="space-y-6 animate-in zoom-in-95 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div>
                <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Cần lưu ý:</span>
                <p className="text-lg font-medium text-slate-900 mt-1">{result.error}</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <span className="text-xs font-bold text-green-600 uppercase tracking-widest">Nên viết là:</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{result.correct_sentence}</p>
              </div>
            </div>

            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 space-y-4">
              <div>
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-widest">Giải thích cho bạn:</span>
                <p className="text-slate-800 mt-1 leading-relaxed">{result.explanation}</p>
              </div>
              <div className="pt-4 border-t border-indigo-200/30">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-widest">Ví dụ tương tự:</span>
                <p className="font-bold text-slate-900 mt-1">{result.similar_example.en}</p>
                <p className="text-sm text-slate-600 italic">{result.similar_example.vi}</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-2xl text-white shadow-xl shadow-indigo-100 flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-white/80 text-sm uppercase tracking-wider">Lời nhắn từ gia sư</p>
              <p className="text-lg font-bold">{result.motivation}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentenceChecker;
