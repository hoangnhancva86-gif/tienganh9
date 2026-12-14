
import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import TeacherDashboard from './components/TeacherDashboard';
import Layout from './components/Layout';
import TopicCard from './components/TopicCard';
import GrammarView from './components/GrammarView';
import SentenceChecker from './components/SentenceChecker';
import QuizView from './components/QuizView';
import SentenceTransformView from './components/SentenceTransformView';
import SentenceBuildingView from './components/SentenceBuildingView';
import VerbConjugationView from './components/VerbConjugationView';
import Dashboard from './components/Dashboard';
import { GameHub } from './components/GameHub';
import { GrammarExplanation, TOPICS, GrammarTopic, UserStats } from './types';
import { getGrammarExplanation } from './services/geminiService';
import { saveTopicView, getStudentProgress, incrementTopicError } from './services/progressService';

type ViewType = 'grammar' | 'checker' | 'quiz' | 'transform' | 'building' | 'conjugation' | 'dashboard' | 'game';

const StudentApp: React.FC = () => {
  const { profile } = useAuth();
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedTopic, setSelectedTopic] = useState<GrammarTopic>(TOPICS[0]);
  const [explanation, setExplanation] = useState<GrammarExplanation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Stats from Firebase
  const [stats, setStats] = useState<UserStats>({
    viewedTopicIds: [],
    topicErrorCounts: {},
    totalQuestionsAnswered: 0
  });

  // Load stats from Firebase on mount
  useEffect(() => {
    if (profile?.uid) {
      getStudentProgress(profile.uid).then(data => {
        setStats({
          viewedTopicIds: data.viewedTopicIds,
          topicErrorCounts: data.topicErrorCounts,
          totalQuestionsAnswered: data.totalQuestionsAnswered
        });
      }).catch(console.error);
    }
  }, [profile?.uid]);

  const fetchTopicData = useCallback(async (topic: GrammarTopic) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getGrammarExplanation(topic.title);
      setExplanation(data);

      // Track topic view in Firebase
      if (profile?.uid) {
        await saveTopicView(profile.uid, topic.id, topic.title);
        setStats(prev => ({
          ...prev,
          viewedTopicIds: prev.viewedTopicIds.includes(topic.id)
            ? prev.viewedTopicIds
            : [...prev.viewedTopicIds, topic.id]
        }));
      }
    } catch (err: any) {
      setError(err.message || 'Có lỗi xảy ra khi tải dữ liệu.');
      setExplanation(null);
    } finally {
      setIsLoading(false);
    }
  }, [profile?.uid]);

  useEffect(() => {
    if (currentView === 'grammar') {
      fetchTopicData(selectedTopic);
    }
  }, [selectedTopic, currentView, fetchTopicData]);

  const handleTopicClick = (topic: GrammarTopic) => {
    setSelectedTopic(topic);
    setCurrentView('grammar');
    if (window.innerWidth < 768) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleQuizError = async (topicTitle: string) => {
    // Save error to Firebase
    if (profile?.uid) {
      await incrementTopicError(profile.uid, topicTitle);
    }
    setStats(prev => {
      const counts = { ...prev.topicErrorCounts };
      counts[topicTitle] = (counts[topicTitle] || 0) + 1;
      return {
        ...prev,
        topicErrorCounts: counts,
        totalQuestionsAnswered: prev.totalQuestionsAnswered + 1
      };
    });
  };

  const handleNavigateToTopic = (topicId: string) => {
    const topic = TOPICS.find(t => t.id === topicId);
    if (topic) {
      setSelectedTopic(topic);
      setCurrentView('grammar');
    }
  };

  const handlePracticeErrors = (topicTitle: string) => {
    // Tìm topic từ title (topicErrorCounts lưu theo title)
    const topic = TOPICS.find(t => t.title === topicTitle);
    if (topic) {
      setSelectedTopic(topic);
    }
    setCurrentView('conjugation');
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Topics */}
        <aside className="w-full md:w-80 shrink-0">
          <div className="sticky top-24 space-y-4">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'dashboard'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'dashboard'
                  ? { background: 'linear-gradient(135deg, #ff9a56, #ff6b6b)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(255,107,107,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-bold">Lộ trình học</span>
              </button>

              <button
                onClick={() => setCurrentView('checker')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'checker'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'checker'
                  ? { background: 'linear-gradient(135deg, #ec407a, #d81b60)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(236,64,122,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span className="font-bold">Kiểm tra câu</span>
              </button>

              <button
                onClick={() => setCurrentView('quiz')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'quiz'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'quiz'
                  ? { background: 'linear-gradient(135deg, #ff9800, #f57c00)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(255,152,0,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span className="font-bold">Luyện tập (20 câu)</span>
              </button>

              <button
                onClick={() => setCurrentView('transform')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'transform'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'transform'
                  ? { background: 'linear-gradient(135deg, #ab47bc, #7b1fa2)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(171,71,188,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span className="font-bold">Viết câu tương đương</span>
              </button>

              <button
                onClick={() => setCurrentView('building')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'building'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'building'
                  ? { background: 'linear-gradient(135deg, #26a69a, #00897b)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(38,166,154,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
                <span className="font-bold">Viết câu từ từ cho sẵn</span>
              </button>

              <button
                onClick={() => setCurrentView('conjugation')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'conjugation'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'conjugation'
                  ? { background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(124,58,237,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                <span className="font-bold">Chia động từ</span>
              </button>

              <button
                onClick={() => setCurrentView('game')}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all duration-300 ${currentView === 'game'
                    ? 'text-white shadow-lg'
                    : 'text-amber-900 hover:shadow-md'
                  }`}
                style={currentView === 'game'
                  ? { background: 'linear-gradient(135deg, #ff416c, #ff4b2b)', borderColor: 'transparent', boxShadow: '0 8px 20px rgba(255,65,108,0.3)' }
                  : { background: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,154,86,0.2)' }
                }
              >
                <span className="text-xl">🎮</span>
                <span className="font-bold">Game rèn luyện</span>
              </button>
            </div>

            <div className="pt-4" style={{ borderTop: '2px dashed rgba(255,154,86,0.3)' }}>
              <div className="flex items-center justify-between mb-4 px-1">
                <h2 className="text-sm font-bold uppercase tracking-widest px-3 py-1.5 rounded-full" style={{ background: 'linear-gradient(135deg, #ff9a56, #ff6b6b)', color: 'white', fontSize: '0.7rem' }}>📚 Ngữ pháp lớp 9</h2>
              </div>
              <div className="space-y-2 max-h-[calc(100vh-25rem)] overflow-y-auto pr-2 custom-scrollbar">
                {TOPICS.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    isActive={selectedTopic.id === topic.id && currentView === 'grammar'}
                    onClick={() => handleTopicClick(topic)}
                  />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-grow min-h-[500px]">
          {currentView === 'dashboard' ? (
            <Dashboard stats={stats} onNavigateToTopic={handleNavigateToTopic} onPracticeErrors={handlePracticeErrors} />
          ) : currentView === 'checker' ? (
            <SentenceChecker />
          ) : currentView === 'quiz' ? (
            <QuizView topicTitle={selectedTopic.title} onErrorOccurred={handleQuizError} />
          ) : currentView === 'transform' ? (
            <SentenceTransformView topicTitle={selectedTopic.title} />
          ) : currentView === 'building' ? (
            <SentenceBuildingView topicTitle={selectedTopic.title} />
          ) : currentView === 'conjugation' ? (
            <VerbConjugationView topicTitle={selectedTopic.title} />
          ) : currentView === 'game' ? (
            <GameHub />
          ) : (
            <>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-full py-20 space-y-4">
                  <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-500 font-medium animate-pulse">Đang chuẩn bị bài học cho bạn...</p>
                </div>
              ) : error ? (
                <div className="bg-red-50 p-8 rounded-3xl border border-red-100 text-center space-y-4">
                  <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-red-900">Rất tiếc!</h3>
                    <p className="text-red-700">{error}</p>
                  </div>
                  <button
                    onClick={() => fetchTopicData(selectedTopic)}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl font-semibold transition-colors shadow-sm"
                  >
                    Thử lại ngay
                  </button>
                </div>
              ) : explanation ? (
                <div className="space-y-6">
                  <GrammarView data={explanation} topicTitle={selectedTopic.title} />
                  <div className="flex justify-center pt-8">
                    <button
                      onClick={() => setCurrentView('quiz')}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-lg shadow-orange-100 transition-transform hover:scale-105"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      Luyện tập 20 câu trắc nghiệm ngay!
                    </button>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}
      </style>
    </Layout>
  );
};

const ReRegisterForm: React.FC = () => {
  const { reRegisterStudent, signOut, error, clearError } = useAuth();
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [school, setSchool] = useState('');
  const [ward, setWard] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !className.trim() || !school.trim() || !ward.trim()) return;
    setSubmitting(true);
    try {
      await reRegisterStudent(fullName, className, school, ward);
    } catch { /* error handled in context */ }
    setSubmitting(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-8 text-center"
      style={{ background: 'linear-gradient(180deg, #fff0e6 0%, #fce4ec 50%, #f3e5f5 100%)' }}>
      <div className="w-full max-w-md rounded-3xl p-8 shadow-xl" style={{ background: 'linear-gradient(145deg, #fffaf0, #fff5eb)', border: '2px solid rgba(255,255,255,0.5)' }}>
        <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-md mb-4">
          ⚠️
        </div>
        <h2 className="text-xl font-bold mb-2" style={{ color: '#c0392b' }}>Hồ sơ đã bị xóa</h2>
        <p className="text-sm leading-relaxed mb-6" style={{ color: '#8b5e3c' }}>
          Giáo viên đã xóa hồ sơ của bạn. Bạn có thể <strong>tạo lại hồ sơ mới</strong> với tài khoản hiện tại, hoặc đăng xuất để dùng tài khoản khác.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm font-medium" style={{ background: '#fff0f0', border: '1px solid #ffb3b3', color: '#c0392b' }}>
            ⚠️ {error}
          </div>
        )}

        {!showForm ? (
          <div className="space-y-3">
            <button
              onClick={() => { setShowForm(true); clearError(); }}
              className="w-full py-3 px-6 rounded-xl font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-95"
              style={{ background: 'linear-gradient(135deg, #ff9a56, #ff6b6b)', boxShadow: '0 6px 20px rgba(255,107,107,0.3)' }}
            >
              📝 Tạo lại hồ sơ mới
            </button>
            <button
              onClick={() => signOut()}
              className="w-full py-3 px-6 rounded-xl font-bold transition-all duration-200 hover:scale-[1.02] active:scale-95"
              style={{ background: '#f5f5f4', color: '#78716c', border: '1px solid #d6d3d1' }}
            >
              🚪 Đăng xuất
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-left">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: '#8b5e3c' }}>Họ và tên</label>
              <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Văn A"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ border: '2px solid #f0d9c0', background: '#fffcf8' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: '#8b5e3c' }}>Lớp</label>
              <input type="text" required value={className} onChange={e => setClassName(e.target.value)}
                placeholder="Ví dụ: 9A1"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ border: '2px solid #f0d9c0', background: '#fffcf8' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: '#8b5e3c' }}>Trường</label>
              <input type="text" required value={school} onChange={e => setSchool(e.target.value)}
                placeholder="Ví dụ: THCS Nguyễn Du"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ border: '2px solid #f0d9c0', background: '#fffcf8' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: '#8b5e3c' }}>Xã / Phường</label>
              <input type="text" required value={ward} onChange={e => setWard(e.target.value)}
                placeholder="Ví dụ: Phường Tân Định"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ border: '2px solid #f0d9c0', background: '#fffcf8' }}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={submitting}
                className="flex-1 py-3 rounded-xl font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-60 flex items-center justify-center min-h-[48px]"
                style={{ background: 'linear-gradient(135deg, #ff9a56, #ff6b6b)', boxShadow: '0 6px 20px rgba(255,107,107,0.3)' }}
              >
                {submitting ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : '✅ Xác nhận'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-3 rounded-xl font-bold transition-all duration-200"
                style={{ background: '#f5f5f4', color: '#78716c', border: '1px solid #d6d3d1' }}
              >
                Hủy
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { user, profile, loading, profileMissing, dbError, retrying, retryLoadProfile, signOut } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4"
        style={{ background: 'linear-gradient(180deg, #fff0e6 0%, #fce4ec 50%, #f3e5f5 100%)' }}>
        <div className="w-12 h-12 border-4 rounded-full animate-spin" style={{ borderColor: '#ff9a56', borderTopColor: 'transparent' }}></div>
        <p className="font-medium" style={{ color: '#8b5e3c' }}>Đang tải...</p>
      </div>
    );
  }

  // Lỗi kết nối Database — KHÔNG đẩy về LoginPage
  if (user && dbError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-8 text-center"
        style={{ background: 'linear-gradient(180deg, #fff0e6 0%, #fce4ec 50%, #f3e5f5 100%)' }}>
        <div className="w-full max-w-md rounded-3xl p-8 shadow-xl" style={{ background: 'linear-gradient(145deg, #fffaf0, #fff5eb)', border: '2px solid rgba(255,255,255,0.5)' }}>
          <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto text-4xl shadow-md mb-4">
            📡
          </div>
          <h2 className="text-xl font-bold mb-2" style={{ color: '#c0392b' }}>Lỗi kết nối cơ sở dữ liệu</h2>
          <p className="text-sm leading-relaxed mb-6" style={{ color: '#8b5e3c' }}>
            Không thể tải hồ sơ người dùng. Nguyên nhân có thể do mất mạng hoặc cơ sở dữ liệu đang bảo trì.
          </p>
          <div className="space-y-3">
            <button
              onClick={retryLoadProfile}
              disabled={retrying}
              className="w-full py-3 px-6 rounded-xl font-bold text-white transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-60 flex items-center justify-center min-h-[48px]"
              style={{ background: 'linear-gradient(135deg, #ff9a56, #ff6b6b)', boxShadow: '0 6px 20px rgba(255,107,107,0.3)' }}
            >
              {retrying ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                  Đang thử lại...
                </>
              ) : '🔄 Thử lại'}
            </button>
            <button
              onClick={() => signOut()}
              className="w-full py-3 px-6 rounded-xl font-bold transition-all duration-200"
              style={{ background: '#f5f5f4', color: '#78716c', border: '1px solid #d6d3d1' }}
            >
              🚪 Đăng xuất
            </button>
          </div>
          <p className="text-xs mt-4" style={{ color: '#c9a07a' }}>
            Nếu vẫn lỗi, hãy liên hệ giáo viên để kiểm tra cấu hình Firebase Database Rules.
          </p>
        </div>
      </div>
    );
  }

  // Trường hợp tài khoản Auth tồn tại nhưng profile trong DB bị thiếu/xóa
  if (user && profileMissing) {
    return <ReRegisterForm />;
  }

  if (!user || !profile) {
    return <LoginPage />;
  }

  if (profile.role === 'teacher') {
    return <TeacherDashboard />;
  }

  return <StudentApp />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
