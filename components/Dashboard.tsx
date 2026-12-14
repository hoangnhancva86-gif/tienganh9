
import React, { useState, useEffect, useRef } from 'react';
import { UserStats, LearningRecommendation, TOPICS } from '../types';
import { getLearningRecommendation } from '../services/geminiService';
import HonorBoard from './HonorBoard';

interface DashboardProps {
  stats: UserStats;
  onNavigateToTopic: (topicId: string) => void;
  onPracticeErrors: (topicTitle: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, onNavigateToTopic, onPracticeErrors }) => {
  const [recommendation, setRecommendation] = useState<LearningRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const lastStatsKey = useRef<string>('');

  // Serialize stats to detect actual data changes (not just reference changes)
  const statsKey = JSON.stringify({
    v: stats.viewedTopicIds,
    e: stats.topicErrorCounts,
    t: stats.totalQuestionsAnswered
  });

  useEffect(() => {
    // Skip if stats haven't actually changed
    if (statsKey === lastStatsKey.current) return;
    lastStatsKey.current = statsKey;

    const fetchRecommendation = async () => {
      if (stats.viewedTopicIds.length === 0 && Object.keys(stats.topicErrorCounts).length === 0) return;
      
      setIsLoading(true);
      try {
        const viewedTitles = stats.viewedTopicIds.map(id => TOPICS.find(t => t.id === id)?.title || id);
        
        let mostFrequentErrorTopic = "";
        let maxErrors = -1;
        // Fix: Explicitly cast Object.entries to allow comparison with number and avoid 'unknown' type errors
        (Object.entries(stats.topicErrorCounts) as [string, number][]).forEach(([topic, count]) => {
          if (count > maxErrors) {
            maxErrors = count;
            mostFrequentErrorTopic = topic;
          }
        });

        const rec = await getLearningRecommendation({
          viewedTopics: viewedTitles,
          errors: stats.topicErrorCounts,
          mostFrequentErrorTopic
        });
        setRecommendation(rec);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendation();
  }, [statsKey]);

  const progressPercent = Math.round((stats.viewedTopicIds.length / TOPICS.length) * 100);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Bảng Vinh Danh */}
      <HonorBoard />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{stats.viewedTopicIds.length}</h3>
          <p className="text-slate-500 text-sm">Chủ điểm đã học</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{progressPercent}%</h3>
          <p className="text-slate-500 text-sm">Tiến độ hoàn thành</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          {/* Fix: Cast Object.values to number[] to ensure reduce works without unknown operator error */}
          <h3 className="text-2xl font-bold text-slate-900">{(Object.values(stats.topicErrorCounts) as number[]).reduce((a, b) => a + b, 0)}</h3>
          <p className="text-slate-500 text-sm">Lỗi cần lưu ý</p>
        </div>
      </div>

      <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold">Lộ trình dành cho bạn</h2>
        </div>

        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-white/20 rounded w-3/4"></div>
            <div className="h-4 bg-white/20 rounded w-1/2"></div>
            <div className="h-12 bg-white/20 rounded-xl mt-4"></div>
          </div>
        ) : recommendation ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-white/70 text-sm font-bold uppercase tracking-widest mb-2">Điểm yếu cần tập trung</h4>
                <p className="text-lg font-bold">{recommendation.weak_point}</p>
              </div>
              <div>
                <h4 className="text-white/70 text-sm font-bold uppercase tracking-widest mb-2">Gợi ý chủ điểm tiếp theo</h4>
                <p className="text-lg font-bold">{recommendation.next_topic}</p>
              </div>
            </div>
            
            <div className="bg-white/10 p-6 rounded-2xl border border-white/20 italic">
              <p className="text-lg">"{recommendation.advice}"</p>
            </div>

            <div className="flex justify-end">
               <button 
                onClick={() => {
                  const nextTopic = TOPICS.find(t => t.title.toLowerCase().includes(recommendation.next_topic.toLowerCase()));
                  if (nextTopic) onNavigateToTopic(nextTopic.id);
                }}
                className="bg-white text-indigo-600 px-8 py-3 rounded-xl font-bold hover:bg-slate-50 transition-colors shadow-lg"
              >
                Học ngay bài tiếp theo
              </button>
            </div>
          </div>
        ) : (
          <p className="text-white/80">Hãy học một vài bài và làm trắc nghiệm để mình có thể đề xuất lộ trình phù hợp cho bạn nhé!</p>
        )}
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-slate-800">Chi tiết lỗi sai theo chủ điểm</h3>
          {Object.keys(stats.topicErrorCounts).length > 0 && (
            <span className="text-xs text-slate-400 italic">Nhấn "Luyện lại" để củng cố</span>
          )}
        </div>
        {Object.keys(stats.topicErrorCounts).length > 0 ? (
          <div className="space-y-3">
            {Object.entries(stats.topicErrorCounts)
              .sort(([,a], [,b]) => (b as number) - (a as number))
              .map(([topic, count]) => (
              <div key={topic} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors group">
                <span className="font-medium text-slate-700 flex-1">{topic}</span>
                <div className="flex items-center gap-3">
                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full font-bold text-sm">
                    {count as number} lỗi
                  </span>
                  <button
                    onClick={() => onPracticeErrors(topic)}
                    className="px-4 py-1.5 rounded-full font-bold text-sm transition-all duration-200"
                    style={{
                      background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                      color: 'white',
                      boxShadow: '0 2px 8px rgba(124,58,237,0.25)',
                    }}
                    onMouseEnter={e => { (e.target as HTMLElement).style.transform = 'translateY(-1px)'; (e.target as HTMLElement).style.boxShadow = '0 4px 12px rgba(124,58,237,0.35)'; }}
                    onMouseLeave={e => { (e.target as HTMLElement).style.transform = ''; (e.target as HTMLElement).style.boxShadow = '0 2px 8px rgba(124,58,237,0.25)'; }}
                  >
                    ✏️ Luyện lại
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-slate-400">Bạn chưa làm sai câu nào cả. Tuyệt quá! 🎉</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
