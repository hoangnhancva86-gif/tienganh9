import React, { useState, useMemo, useEffect, useRef } from 'react';
import { SentenceTransformExercise, SentenceCheckResult, TOPICS } from '../types';
import { generateSentenceTransform } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import { incrementTopicError } from '../services/progressService';
import { getExercisesFromBank, countExercisesForTopic, getAvailableTopicIds } from '../data/sentenceTransformBank';

interface Props {
  topicTitle: string;
}

const SentenceTransformView: React.FC<Props> = ({ topicTitle }) => {
  const { profile } = useAuth();
  const [mode, setMode] = useState<'easy' | 'hard'>('easy');
  const [source, setSource] = useState<'bank' | 'ai'>('bank');
  const [exercises, setExercises] = useState<SentenceTransformExercise[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [checkResult, setCheckResult] = useState<SentenceCheckResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isFinished, setIsFinished] = useState(false);
  const lastStartRef = useRef<number>(0);

  // Tìm topicId từ topicTitle (từ sidebar)
  const parentTopicId = useMemo(() => {
    const topic = TOPICS.find(t => t.title === topicTitle);
    return topic?.id || '';
  }, [topicTitle]);

  // Danh sách topicId có bài tập trong bank
  const availableBankTopicIds = useMemo(() => getAvailableTopicIds(), []);

  // Topic đang chọn trong component (user có thể đổi qua dropdown)
  const [selectedTopicId, setSelectedTopicId] = useState<string>(parentTopicId);

  // Khi parent topic thay đổi (user click sidebar), cập nhật selected + ưu tiên bank nếu có
  useEffect(() => {
    setSelectedTopicId(parentTopicId);
    // Solution #5: Tự động ưu tiên nguồn "bank" nếu topic có bài tập sẵn
    if (availableBankTopicIds.includes(parentTopicId)) {
      setSource('bank');
    }
  }, [parentTopicId, availableBankTopicIds]);

  // Khi chọn source = bank, nếu topic hiện tại không có bài → auto-chuyển sang topic có bài
  useEffect(() => {
    if (source === 'bank' && !availableBankTopicIds.includes(selectedTopicId) && availableBankTopicIds.length > 0) {
      setSelectedTopicId(availableBankTopicIds[0]);
    }
  }, [source, selectedTopicId, availableBankTopicIds]);

  // Topic title hiện tại (theo selectedTopicId)
  const activeTopicTitle = useMemo(() => {
    const topic = TOPICS.find(t => t.id === selectedTopicId);
    return topic?.title || topicTitle;
  }, [selectedTopicId, topicTitle]);

  // Đếm số câu trong ngân hàng cho chủ điểm đang chọn
  const bankCount = useMemo(() => countExercisesForTopic(selectedTopicId), [selectedTopicId]);

  const startExercise = async () => {
    // Cooldown 3 giây ngăn nhấn liên tục
    const now = Date.now();
    if (now - lastStartRef.current < 3000) return;
    lastStartRef.current = now;

    setIsLoading(true);
    setError(null);
    setExercises(null);
    setCurrentIndex(0);
    setUserAnswer('');
    setCheckResult(null);
    setScore({ correct: 0, total: 0 });
    setIsFinished(false);

    try {
      if (source === 'bank') {
        // Lấy từ ngân hàng câu của thầy/cô
        const bankExercises = getExercisesFromBank(selectedTopicId);
        if (!bankExercises || bankExercises.length === 0) {
          setError('Chủ điểm này chưa có bài tập trong ngân hàng. Hãy chọn chủ điểm khác hoặc chọn "AI tự sinh".');
          return;
        }
        setExercises(bankExercises);
      } else {
        // Gọi AI sinh bài tập
        const data = await generateSentenceTransform(activeTopicTitle, mode);
        setExercises(data.exercises);
      }
    } catch (err: any) {
      setError(err.message || 'Không thể tải bài tập.');
    } finally {
      setIsLoading(false);
    }
  };

  // Chuẩn hóa chuỗi để so khớp đáp án
  const normalizeAnswer = (s: string): string => {
    return s
      .toLowerCase()
      .trim()
      .replace(/\s+/g, ' ')        // gộp khoảng trắng thừa
      .replace(/[.!?]+$/, '')       // bỏ dấu câu cuối
      .replace(/['']/g, "'")        // chuẩn hóa dấu nháy
      .trim();
  };

  const handleCheck = async () => {
    if (!exercises || !userAnswer.trim()) return;
    const ex = exercises[currentIndex];
    setIsChecking(true);
    setCheckResult(null);

    try {
      // --- CHẤM OFFLINE cho cả bank lẫn AI mode ---
      // AI đã trả về correct_answer khi sinh bài, không cần gọi API thêm
      const studentNorm = normalizeAnswer(userAnswer);
      const correctNorm = normalizeAnswer(ex.correct_answer);

      // Tạo danh sách đáp án hợp lệ (hỗ trợ was/were, he's/he has)
      const correctVariants = [correctNorm];
      if (ex.correct_answer.includes('/')) {
        // "was/were" → tạo 2 phiên bản
        const parts = ex.correct_answer.split('/');
        if (parts.length === 2) {
          const base = ex.correct_answer;
          const slashIndex = base.indexOf('/');
          const before = base.substring(0, slashIndex).lastIndexOf(' ') + 1;
          const after = base.indexOf(' ', slashIndex);
          const wordWithSlash = base.substring(before, after === -1 ? base.length : after);
          const [w1, w2] = wordWithSlash.split('/');
          correctVariants.push(normalizeAnswer(base.replace(wordWithSlash, w1)));
          correctVariants.push(normalizeAnswer(base.replace(wordWithSlash, w2)));
        }
      }

      let isCorrect = correctVariants.includes(studentNorm);

      // Chế độ Dễ: HS chỉ điền phần thiếu → ghép partial_answer + userAnswer rồi so khớp
      if (!isCorrect && ex.partial_answer) {
        const prefix = ex.partial_answer.replace(/___+/g, '').trim();
        const combined = normalizeAnswer(prefix + ' ' + userAnswer);
        isCorrect = correctVariants.includes(combined);
      }

      const result: SentenceCheckResult = {
        is_correct: isCorrect,
        student_answer: userAnswer.trim(),
        correct_answer: ex.correct_answer,
        explanation: isCorrect
          ? 'Bạn đã viết đúng! Câu trả lời hoàn toàn chính xác.'
          : `Đáp án đúng là: "${ex.correct_answer}". Hãy so sánh với câu bạn viết và chú ý điểm khác biệt nhé.`,
        grammar_note: ex.grammar_point,
        motivation: isCorrect
          ? 'Xuất sắc! Tiếp tục phát huy nhé! 🎉'
          : 'Đừng nản! Mỗi lần sai là một lần học. Cố gắng lên! 💪'
      };

      setCheckResult(result);
      setScore(prev => ({
        correct: prev.correct + (result.is_correct ? 1 : 0),
        total: prev.total + 1
      }));

      // Track errors in Firebase
      if (!result.is_correct && profile?.uid) {
        incrementTopicError(profile.uid, topicTitle).catch(console.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsChecking(false);
    }
  };

  const nextExercise = () => {
    if (currentIndex < (exercises?.length || 0) - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setCheckResult(null);
    } else {
      setIsFinished(true);
    }
  };

  const current = exercises?.[currentIndex];
  const percentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  // Loading state
  if (isLoading) {
    return (
      <div className="st-center">
        <div className="st-spinner"></div>
        <p>Đang soạn 10 câu viết lại cho bạn...</p>
      </div>
    );
  }

  // Error state
  if (error && !exercises) {
    return (
      <div className="st-error-box">
        <h3>Oops!</h3>
        <p>{error}</p>
        <button onClick={startExercise} className="st-btn primary">Thử lại</button>
      </div>
    );
  }

  // Start screen
  if (!exercises) {
    return (
      <div className="st-start">
        <div className="st-start-icon">✍️</div>
        <h2>Viết câu tương đương</h2>
        <p className="st-start-desc">
          Luyện viết lại câu — kỹ năng quan trọng trong đề thi!
        </p>

        {/* Chọn chủ điểm */}
        <div className="st-topic-select">
          <div className="st-section-label">📌 Chọn chủ điểm</div>
          <select
            value={selectedTopicId}
            onChange={(e) => setSelectedTopicId(e.target.value)}
            className="st-topic-dropdown"
          >
            {source === 'bank' ? (
              // Khi chọn bank: chỉ hiện topic có bài tập
              availableBankTopicIds.map(tid => {
                const t = TOPICS.find(x => x.id === tid);
                const count = countExercisesForTopic(tid);
                return t ? (
                  <option key={tid} value={tid}>
                    {t.title} ({count} câu)
                  </option>
                ) : null;
              })
            ) : (
              // Khi chọn AI: hiện tất cả topics
              TOPICS.map(t => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))
            )}
          </select>
        </div>

        {/* Chọn nguồn bài tập */}
        <div className="st-source-select">
          <div className="st-section-label">📚 Nguồn bài tập</div>
          <div className="st-source-buttons">
            <button
              onClick={() => setSource('bank')}
              className={`st-source-btn ${source === 'bank' ? 'active' : ''}`}
              disabled={bankCount === 0}
            >
              <span className="st-source-icon">📖</span>
              <span className="st-source-title">Bài tập của thầy/cô</span>
              <span className="st-source-desc">
                {bankCount > 0 ? `${bankCount} câu có sẵn` : 'Chưa có bài tập'}
              </span>
            </button>
            <button
              onClick={() => setSource('ai')}
              className={`st-source-btn ${source === 'ai' ? 'active' : ''}`}
            >
              <span className="st-source-icon">🤖</span>
              <span className="st-source-title">AI tự sinh</span>
              <span className="st-source-desc">10 câu ngẫu nhiên mới</span>
            </button>
          </div>
        </div>

        {/* Chế độ (chỉ hiện khi dùng AI) */}
        {source === 'ai' && (
          <div className="st-mode-select">
            <div className="st-section-label">⚙️ Mức độ</div>
            <div className="st-mode-buttons">
              <button
                onClick={() => setMode('easy')}
                className={`st-mode-btn ${mode === 'easy' ? 'active easy' : ''}`}
              >
                <span className="st-mode-emoji">📝</span>
                <span className="st-mode-title">Dễ — Điền chỗ trống</span>
                <span className="st-mode-desc">Câu đã có sẵn 1 phần, điền phần còn thiếu</span>
              </button>
              <button
                onClick={() => setMode('hard')}
                className={`st-mode-btn ${mode === 'hard' ? 'active hard' : ''}`}
              >
                <span className="st-mode-emoji">🧠</span>
                <span className="st-mode-title">Khó — Viết lại hoàn toàn</span>
                <span className="st-mode-desc">Tự viết cả câu mới từ gợi ý</span>
              </button>
            </div>
          </div>
        )}

        <button onClick={startExercise} className="st-btn primary large" disabled={source === 'bank' && bankCount === 0}>
          🚀 Bắt đầu luyện tập
        </button>

        {source === 'ai' && bankCount > 0 && (
          <p style={{ fontSize: '0.8rem', color: '#6366f1', marginTop: '0.75rem', fontWeight: 500 }}>
            💡 Chủ điểm này có {bankCount} bài tập sẵn từ thầy/cô — dùng "Bài tập của thầy/cô" sẽ nhanh hơn và không tốn API!
          </p>
        )}

        <style>{componentStyles}</style>
      </div>
    );
  }

  // Finished screen
  if (isFinished) {
    const emoji = percentage >= 80 ? '🎉' : percentage >= 50 ? '👍' : '💪';
    return (
      <div className="st-result">
        <div className="st-result-emoji">{emoji}</div>
        <h2>Hoàn thành!</h2>
        <div className="st-result-score">
          <div className="st-result-number">{score.correct}/{score.total}</div>
          <div className="st-result-label">câu đúng</div>
          <div className={`st-result-pct ${percentage >= 70 ? 'good' : percentage >= 50 ? 'ok' : 'low'}`}>
            {percentage}%
          </div>
        </div>
        <p className="st-result-msg">
          {percentage >= 80
            ? 'Xuất sắc! Bạn nắm rất vững chủ điểm này.'
            : percentage >= 50
              ? 'Khá tốt! Hãy ôn thêm để hoàn thiện hơn nhé.'
              : 'Cố gắng hơn nữa! Hãy xem lại bài học rồi thử lại.'}
        </p>
        <div className="st-result-actions">
          <button onClick={startExercise} className="st-btn primary">🔄 Làm lại</button>
          <button onClick={() => { setExercises(null); setIsFinished(false); }} className="st-btn secondary">📋 Đổi chế độ</button>
        </div>

        <style>{componentStyles}</style>
      </div>
    );
  }

  // Exercise view
  return (
    <div className="st-exercise">
      {/* Progress bar */}
      <div className="st-progress-bar">
        <div className="st-progress-fill" style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}></div>
      </div>
      <div className="st-progress-text">
        <span>Câu {currentIndex + 1}/{exercises.length}</span>
        <span className="st-score-mini">✅ {score.correct} | ❌ {score.total - score.correct}</span>
      </div>

      {current && (
        <div className="st-card">
          {/* Mode badge */}
          <div className={`st-badge ${source === 'bank' ? 'easy' : mode}`}>
            {source === 'bank' ? '📖 Ngân hàng bài tập' : (mode === 'easy' ? '📝 Điền chỗ trống' : '🧠 Viết lại hoàn toàn')}
          </div>

          {/* Original sentence */}
          <div className="st-original">
            <div className="st-label">Câu gốc:</div>
            <div className="st-sentence">{current.original}</div>
            <div className="st-translate">{current.original_vi}</div>
          </div>

          {/* Hint */}
          <div className="st-hint">
            <span className="st-hint-label">💡 Từ gợi ý:</span>
            <span className="st-hint-word">{current.hint_word}</span>
          </div>

          {/* Partial answer for easy mode or bank exercises */}
          {(source === 'bank' || mode === 'easy') && current.partial_answer && (
            <div className="st-partial">
              <span className="st-label">Viết lại:</span>
              <span className="st-partial-text">{current.partial_answer}</span>
            </div>
          )}

          {/* Input */}
          <div className="st-input-area">
            <label className="st-label">
              {(source === 'bank' && current.partial_answer) || mode === 'easy' ? 'Điền phần còn thiếu:' : 'Viết lại câu hoàn chỉnh:'}
            </label>
            <textarea
              value={userAnswer}
              onChange={e => setUserAnswer(e.target.value)}
              placeholder={mode === 'easy' ? 'Điền vào đây...' : 'Viết câu mới ở đây...'}
              className="st-textarea"
              disabled={!!checkResult}
              rows={2}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey && !checkResult) {
                  e.preventDefault();
                  handleCheck();
                }
              }}
            />
            {!checkResult ? (
              <button
                onClick={handleCheck}
                disabled={isChecking || !userAnswer.trim()}
                className="st-btn primary"
              >
                {isChecking ? (
                  <><span className="st-btn-spinner"></span> Đang chấm...</>
                ) : '✅ Kiểm tra'}
              </button>
            ) : (
              <button onClick={nextExercise} className="st-btn primary">
                {currentIndex < exercises.length - 1 ? '➡️ Câu tiếp theo' : '🏁 Xem kết quả'}
              </button>
            )}
          </div>

          {/* Result */}
          {checkResult && (
            <div className={`st-feedback ${checkResult.is_correct ? 'correct' : 'wrong'}`}>
              <div className="st-feedback-header">
                {checkResult.is_correct ? '✅ Chính xác!' : '❌ Chưa đúng'}
              </div>
              <div className="st-feedback-body">
                <div className="st-feedback-row">
                  <strong>Câu bạn viết:</strong> {checkResult.student_answer}
                </div>
                <div className="st-feedback-row">
                  <strong>Đáp án mẫu:</strong> {checkResult.correct_answer}
                </div>
                <div className="st-feedback-row">
                  <strong>Giải thích:</strong> {checkResult.explanation}
                </div>
                <div className="st-grammar-note">
                  📖 {checkResult.grammar_note}
                </div>
                <div className="st-motivation">
                  💬 {checkResult.motivation}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <style>{componentStyles}</style>
    </div>
  );
};

const componentStyles = `
  .st-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 5rem 1rem;
    gap: 1rem;
  }
  .st-spinner {
    width: 48px; height: 48px;
    border: 4px solid #e5e7eb;
    border-top-color: #8b5cf6;
    border-radius: 50%;
    animation: st-spin 0.6s linear infinite;
  }
  @keyframes st-spin { to { transform: rotate(360deg); } }
  .st-center p { color: #64748b; font-weight: 500; animation: pulse 1.5s infinite; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }

  .st-error-box {
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 1.5rem;
    padding: 2rem;
    text-align: center;
  }
  .st-error-box h3 { color: #991b1b; font-size: 1.25rem; margin-bottom: 0.5rem; }
  .st-error-box p { color: #dc2626; margin-bottom: 1rem; }

  /* Start Screen */
  .st-start {
    background: white;
    border-radius: 1.5rem;
    padding: 2.5rem;
    text-align: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    border: 1px solid #e5e7eb;
  }
  .st-start-icon { font-size: 3rem; margin-bottom: 0.5rem; }
  .st-start h2 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin: 0 0 0.5rem; }
  .st-start-desc { color: #64748b; margin-bottom: 1.5rem; line-height: 1.6; }

  /* Source selection */
  .st-source-select {
    margin-bottom: 1.5rem;
    max-width: 500px;
    margin-left: auto;
    margin-right: auto;
  }
  .st-section-label {
    font-size: 0.8rem;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.625rem;
    text-align: left;
  }
  .st-topic-select {
    width: 100%;
    max-width: 500px;
    margin: 0 auto 1rem;
  }
  .st-topic-dropdown {
    width: 100%;
    padding: 0.875rem 1rem;
    border: 2px solid #e5e7eb;
    border-radius: 0.75rem;
    font-size: 0.95rem;
    font-family: inherit;
    font-weight: 600;
    color: #1e293b;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
    outline: none;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 0.75rem center;
    background-size: 1.5rem;
  }
  .st-topic-dropdown:focus {
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.15);
  }
  .st-source-buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }
  .st-source-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 1rem 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 1rem;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }
  .st-source-btn:hover:not(:disabled) { border-color: #a78bfa; }
  .st-source-btn.active {
    border-color: #8b5cf6;
    background: #f5f3ff;
    box-shadow: 0 4px 12px rgba(139,92,246,0.15);
  }
  .st-source-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .st-source-icon { font-size: 1.5rem; }
  .st-source-title { font-weight: 700; font-size: 0.85rem; color: #1e293b; }
  .st-source-desc { font-size: 0.7rem; color: #94a3b8; line-height: 1.3; }

  .st-mode-select {
    margin-bottom: 1.5rem;
    max-width: 500px;
    margin-left: auto;
    margin-right: auto;
  }
  .st-mode-buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }
  .st-mode-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.375rem;
    padding: 1.25rem 1rem;
    border: 2px solid #e5e7eb;
    border-radius: 1rem;
    background: white;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
  }
  .st-mode-btn:hover { border-color: #c4b5fd; }
  .st-mode-btn.active.easy { border-color: #8b5cf6; background: #f5f3ff; box-shadow: 0 4px 12px rgba(139,92,246,0.15); }
  .st-mode-btn.active.hard { border-color: #f59e0b; background: #fffbeb; box-shadow: 0 4px 12px rgba(245,158,11,0.15); }
  .st-mode-emoji { font-size: 1.5rem; }
  .st-mode-title { font-weight: 700; font-size: 0.9rem; color: #1e293b; }
  .st-mode-desc { font-size: 0.75rem; color: #94a3b8; line-height: 1.4; }

  /* Buttons */
  .st-btn {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 0.75rem;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.95rem;
  }
  .st-btn.primary {
    background: linear-gradient(135deg, #8b5cf6, #7c3aed);
    color: white;
    box-shadow: 0 4px 12px rgba(139,92,246,0.3);
  }
  .st-btn.primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(139,92,246,0.35); }
  .st-btn.primary:disabled { opacity: 0.6; cursor: not-allowed; }
  .st-btn.secondary {
    background: #f1f5f9;
    color: #475569;
  }
  .st-btn.secondary:hover { background: #e2e8f0; }
  .st-btn.large { padding: 1rem 2rem; font-size: 1.1rem; }
  .st-btn-spinner {
    width: 18px; height: 18px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: st-spin 0.6s linear infinite;
    display: inline-block;
  }

  /* Progress */
  .st-progress-bar {
    height: 6px;
    background: #e5e7eb;
    border-radius: 3px;
    margin-bottom: 0.5rem;
    overflow: hidden;
  }
  .st-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #8b5cf6, #a78bfa);
    border-radius: 3px;
    transition: width 0.3s ease;
  }
  .st-progress-text {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    color: #64748b;
    margin-bottom: 1rem;
  }
  .st-score-mini { font-weight: 600; }

  /* Exercise Card */
  .st-card {
    background: white;
    border-radius: 1.5rem;
    padding: 2rem;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    border: 1px solid #e5e7eb;
  }
  .st-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 2rem;
    font-size: 0.8rem;
    font-weight: 600;
    margin-bottom: 1rem;
  }
  .st-badge.easy { background: #f5f3ff; color: #7c3aed; }
  .st-badge.hard { background: #fffbeb; color: #b45309; }

  .st-original {
    background: #f8fafc;
    border-left: 4px solid #8b5cf6;
    padding: 1rem 1.25rem;
    border-radius: 0 0.75rem 0.75rem 0;
    margin-bottom: 1rem;
  }
  .st-label {
    font-size: 0.8rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.25rem;
  }
  .st-sentence {
    font-size: 1.15rem;
    font-weight: 600;
    color: #1e293b;
    line-height: 1.5;
    margin-bottom: 0.25rem;
  }
  .st-translate {
    color: #94a3b8;
    font-size: 0.9rem;
    font-style: italic;
  }

  .st-hint {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
    padding: 0.625rem 1rem;
    background: #fffbeb;
    border-radius: 0.625rem;
    border: 1px solid #fde68a;
  }
  .st-hint-label { font-size: 0.85rem; color: #92400e; }
  .st-hint-word {
    font-weight: 700;
    color: #b45309;
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .st-partial {
    margin-bottom: 1rem;
    padding: 0.75rem 1rem;
    background: #f0fdf4;
    border-radius: 0.625rem;
    border: 1px solid #bbf7d0;
  }
  .st-partial-text {
    font-weight: 600;
    color: #166534;
    font-size: 1.05rem;
    margin-left: 0.5rem;
  }

  .st-input-area {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1rem;
  }
  .st-textarea {
    width: 100%;
    padding: 0.875rem 1rem;
    border: 2px solid #e5e7eb;
    border-radius: 0.75rem;
    font-size: 1rem;
    font-family: inherit;
    resize: none;
    outline: none;
    transition: border-color 0.2s;
    box-sizing: border-box;
  }
  .st-textarea:focus { border-color: #8b5cf6; box-shadow: 0 0 0 3px rgba(139,92,246,0.12); }
  .st-textarea:disabled { background: #f8fafc; color: #64748b; }

  /* Feedback */
  .st-feedback {
    margin-top: 1.25rem;
    border-radius: 1rem;
    overflow: hidden;
    animation: st-slideIn 0.3s ease;
  }
  @keyframes st-slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .st-feedback.correct { border: 2px solid #86efac; }
  .st-feedback.wrong { border: 2px solid #fca5a5; }
  .st-feedback-header {
    padding: 0.75rem 1rem;
    font-weight: 700;
    font-size: 1rem;
  }
  .st-feedback.correct .st-feedback-header { background: #dcfce7; color: #166534; }
  .st-feedback.wrong .st-feedback-header { background: #fee2e2; color: #991b1b; }
  .st-feedback-body { padding: 1rem; background: white; }
  .st-feedback-row { margin-bottom: 0.625rem; font-size: 0.9rem; color: #374151; line-height: 1.5; }
  .st-feedback-row strong { color: #1e293b; }
  .st-grammar-note {
    background: #f0f9ff;
    border: 1px solid #bae6fd;
    padding: 0.625rem 0.875rem;
    border-radius: 0.5rem;
    font-size: 0.85rem;
    color: #0369a1;
    margin: 0.75rem 0;
  }
  .st-motivation {
    font-style: italic;
    color: #8b5cf6;
    font-size: 0.9rem;
  }

  /* Result Screen */
  .st-result {
    background: white;
    border-radius: 1.5rem;
    padding: 3rem 2rem;
    text-align: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    border: 1px solid #e5e7eb;
  }
  .st-result-emoji { font-size: 3.5rem; margin-bottom: 0.5rem; }
  .st-result h2 { font-size: 1.5rem; color: #1e293b; margin: 0 0 1.5rem; }
  .st-result-score {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  .st-result-number { font-size: 2.5rem; font-weight: 800; color: #1e293b; }
  .st-result-label { color: #94a3b8; font-size: 0.9rem; }
  .st-result-pct {
    font-size: 1.5rem;
    font-weight: 700;
    padding: 0.25rem 0.75rem;
    border-radius: 0.5rem;
  }
  .st-result-pct.good { background: #dcfce7; color: #166534; }
  .st-result-pct.ok { background: #fef3c7; color: #92400e; }
  .st-result-pct.low { background: #fee2e2; color: #991b1b; }
  .st-result-msg { color: #64748b; margin-bottom: 1.5rem; }
  .st-result-actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }

  @media (max-width: 640px) {
    .st-source-buttons { grid-template-columns: 1fr; }
    .st-mode-buttons { grid-template-columns: 1fr; }
    .st-card { padding: 1.25rem; }
    .st-start { padding: 1.5rem; }
    .st-result { padding: 2rem 1.25rem; }
  }
`;

export default SentenceTransformView;
