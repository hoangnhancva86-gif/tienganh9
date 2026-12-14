
import React, { useState, useEffect, useRef } from 'react';
import { QuizQuestion, QuizResponse } from '../types';
import { generateQuiz } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import { saveQuizResult } from '../services/progressService';

interface QuizViewProps {
  topicTitle: string;
  onErrorOccurred?: (topicTitle: string) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ topicTitle, onErrorOccurred }) => {
  const { profile } = useAuth();
  const [level, setLevel] = useState('Trung bình');
  const [quizData, setQuizData] = useState<QuizQuestion[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const lastStartRef = useRef<number>(0);

  const startQuiz = async () => {
    // Cooldown 3 giây ngăn nhấn liên tục
    const now = Date.now();
    if (now - lastStartRef.current < 3000) return;
    lastStartRef.current = now;

    setIsLoading(true);
    setError(null);
    setQuizData(null);
    setCurrentIndex(0);
    setUserAnswers({});
    setIsFinished(false);
    setShowExplanation(false);

    try {
      const data = await generateQuiz(topicTitle, level);
      setQuizData(data.questions);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tải bài tập.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (option: string) => {
    if (isFinished) return;
    setUserAnswers({ ...userAnswers, [currentIndex]: option });

    const isCorrect = quizData?.[currentIndex]?.correct_answer === option;
    if (!isCorrect && onErrorOccurred) {
      onErrorOccurred(topicTitle);
    }

    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentIndex < (quizData?.length || 0) - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowExplanation(false);
    } else {
      setIsFinished(true);
      // Save quiz result to Firebase
      if (profile?.uid && quizData) {
        const finalScore = calculateScore();
        const errorCount = quizData.length - finalScore;
        saveQuizResult(profile.uid, {
          topicTitle,
          level,
          score: finalScore,
          totalQuestions: quizData.length,
          errorCount
        }).catch(console.error);
      }
    }
  };

  const calculateScore = () => {
    if (!quizData) return 0;
    let score = 0;
    quizData.forEach((q, i) => {
      if (userAnswers[i] === q.correct_answer) score++;
    });
    return score;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">Đang soạn 20 câu hỏi cho bạn...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-8 rounded-3xl border border-red-100 text-center space-y-4">
        <h3 className="text-lg font-bold text-red-900">Oops!</h3>
        <p className="text-red-700">{error}</p>
        <button onClick={startQuiz} className="bg-red-600 text-white px-6 py-2 rounded-xl">Thử lại</button>
      </div>
    );
  }

  if (!quizData) {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Luyện tập trắc nghiệm</h2>
        <p className="text-slate-500 mb-6">Sẵn sàng thử thách bản thân với 20 câu hỏi về <br /><strong>{topicTitle}</strong>?</p>

        <div className="flex justify-center gap-4 mb-8">
          {['Dễ', 'Trung bình', 'Khó'].map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`px-4 py-2 rounded-lg border-2 transition-all ${level === l ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-200'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <button
          onClick={startQuiz}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95"
        >
          Bắt đầu ngay!
        </button>
      </div>
    );
  }

  if (isFinished) {
    const score = calculateScore();
    const percent = (score / quizData.length) * 100;
    return (
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 text-center space-y-6 animate-in zoom-in-95">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
          {score}/{quizData.length}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Hoàn thành!</h2>
          <p className="text-slate-500 mt-2">Bạn đạt {percent}% độ chính xác.</p>
        </div>
        <div className="py-4">
          <p className="text-slate-700 italic">
            {percent >= 80 ? "Xuất sắc! Bạn nắm rất vững kiến thức này." :
              percent >= 50 ? "Khá tốt! Hãy ôn tập thêm các lỗi sai nhé." :
                "Cố gắng lên! Đọc kỹ phần lý thuyết và thử lại nào."}
          </p>
        </div>
        <button
          onClick={() => { setQuizData(null); setIsFinished(false); }}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-100"
        >
          Làm bài mới
        </button>
      </div>
    );
  }

  const q = quizData[currentIndex];
  const selectedAnswer = userAnswers[currentIndex];
  const progress = ((currentIndex + 1) / quizData.length) * 100;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Câu hỏi {currentIndex + 1} / {quizData.length}</span>
        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">Mức độ: {level}</span>
      </div>

      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div className="bg-indigo-600 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="text-xl font-bold text-slate-900 mb-8 leading-relaxed">{q.question}</h3>

        <div className="grid grid-cols-1 gap-3">
          {Object.entries(q.options).map(([key, value]) => {
            const isSelected = selectedAnswer === key;
            const isCorrect = q.correct_answer === key;
            let btnClass = "text-left p-4 rounded-2xl border-2 transition-all duration-200 flex items-center gap-4 ";

            if (showExplanation) {
              if (isCorrect) btnClass += "bg-green-50 border-green-500 text-green-900";
              else if (isSelected) btnClass += "bg-red-50 border-red-500 text-red-900";
              else btnClass += "bg-white border-slate-100 text-slate-400 opacity-60";
            } else {
              btnClass += isSelected ? "bg-indigo-50 border-indigo-600 text-indigo-900" : "bg-white border-slate-100 text-slate-700 hover:border-slate-300";
            }

            return (
              <button
                key={key}
                disabled={showExplanation}
                onClick={() => handleAnswer(key)}
                className={btnClass}
              >
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0 ${showExplanation && isCorrect ? 'bg-green-500 text-white' :
                    showExplanation && isSelected ? 'bg-red-500 text-white' :
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                  {key}
                </span>
                <span className="font-medium">{value}</span>
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-8 p-6 rounded-2xl bg-slate-50 border border-slate-100 animate-in slide-in-from-top-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Giải thích:</h4>
            <p className="text-slate-700 leading-relaxed">{q.explanation}</p>
            <div className="mt-6 flex justify-end">
              <button
                onClick={nextQuestion}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-colors"
              >
                {currentIndex === quizData.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;
