import React, { useState, useMemo, useRef } from 'react';
import { SentenceBuildingExercise, TOPICS } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { incrementTopicError } from '../services/progressService';
import { getBuildingExercises, countBuildingExercises, getAvailableBuildingTopicIds } from '../data/sentenceBuildingBank';

interface Props {
    topicTitle: string;
}

const SentenceBuildingView: React.FC<Props> = ({ topicTitle }) => {
    const { profile } = useAuth();
    const [exercises, setExercises] = useState<SentenceBuildingExercise[] | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswer, setUserAnswer] = useState('');
    const [checkResult, setCheckResult] = useState<{
        is_correct: boolean;
        student_answer: string;
        correct_answer: string;
        correct_answer_vi: string;
        grammar_note: string;
    } | null>(null);
    const [isChecking, setIsChecking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });
    const [isFinished, setIsFinished] = useState(false);
    const lastStartRef = useRef<number>(0);

    // Tìm topicId từ topicTitle
    const parentTopicId = useMemo(() => {
        const topic = TOPICS.find(t => t.title === topicTitle);
        return topic?.id || '';
    }, [topicTitle]);

    // Topics có bài tập trong bank
    const availableTopicIds = useMemo(() => getAvailableBuildingTopicIds(), []);

    const [selectedTopicId, setSelectedTopicId] = useState<string>(
        availableTopicIds.includes(parentTopicId) ? parentTopicId :
            (availableTopicIds.length > 0 ? availableTopicIds[0] : '')
    );

    const bankCount = useMemo(() => countBuildingExercises(selectedTopicId), [selectedTopicId]);

    // Chuẩn hóa đáp án
    const normalizeAnswer = (s: string): string => {
        return s
            .toLowerCase()
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/['']/g, "'")
            .trim();
    };

    // Kiểm tra đáp án — cho phép có hoặc không có dấu câu cuối
    const checkAnswer = (student: string, correct: string): boolean => {
        const sNorm = normalizeAnswer(student);
        const cNorm = normalizeAnswer(correct);

        // So khớp chính xác
        if (sNorm === cNorm) return true;

        // Bỏ dấu câu cuối rồi so
        const stripPunct = (s: string) => s.replace(/[.!?]+$/, '').trim();
        if (stripPunct(sNorm) === stripPunct(cNorm)) return true;

        // Hỗ trợ biến thể was/were, cancelled/canceled, etc.
        if (correct.includes('/')) {
            const slashIdx = correct.indexOf('/');
            const before = correct.substring(0, slashIdx).lastIndexOf(' ') + 1;
            const after = correct.indexOf(' ', slashIdx);
            const wordWithSlash = correct.substring(before, after === -1 ? correct.length : after);
            const [w1, w2] = wordWithSlash.split('/');
            const variant1 = normalizeAnswer(correct.replace(wordWithSlash, w1));
            const variant2 = normalizeAnswer(correct.replace(wordWithSlash, w2));
            if (sNorm === variant1 || sNorm === variant2) return true;
            if (stripPunct(sNorm) === stripPunct(variant1) || stripPunct(sNorm) === stripPunct(variant2)) return true;
        }

        return false;
    };

    const startExercise = () => {
        const now = Date.now();
        if (now - lastStartRef.current < 3000) return;
        lastStartRef.current = now;

        setError(null);
        setExercises(null);
        setCurrentIndex(0);
        setUserAnswer('');
        setCheckResult(null);
        setScore({ correct: 0, total: 0 });
        setIsFinished(false);

        const bankExercises = getBuildingExercises(selectedTopicId);
        if (!bankExercises || bankExercises.length === 0) {
            setError('Chủ điểm này chưa có bài tập. Hãy chọn chủ điểm khác.');
            return;
        }
        setExercises(bankExercises);
    };

    const handleCheck = () => {
        if (!exercises || !userAnswer.trim()) return;
        const ex = exercises[currentIndex];
        setIsChecking(true);

        // 100% offline — không gọi API
        const isCorrect = checkAnswer(userAnswer, ex.correct_answer);

        setCheckResult({
            is_correct: isCorrect,
            student_answer: userAnswer.trim(),
            correct_answer: ex.correct_answer,
            correct_answer_vi: ex.correct_answer_vi,
            grammar_note: ex.grammar_point,
        });
        setScore(prev => ({
            correct: prev.correct + (isCorrect ? 1 : 0),
            total: prev.total + 1
        }));

        if (!isCorrect && profile?.uid) {
            incrementTopicError(profile.uid, topicTitle).catch(console.error);
        }

        setIsChecking(false);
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

    // Error state
    if (error && !exercises) {
        return (
            <div className="sb-error-box">
                <h3>Oops!</h3>
                <p>{error}</p>
                <button onClick={startExercise} className="sb-btn primary">Thử lại</button>
                <style>{componentStyles}</style>
            </div>
        );
    }

    // Start screen
    if (!exercises) {
        return (
            <div className="sb-start">
                <div className="sb-start-icon">🧩</div>
                <h2>Viết câu hoàn chỉnh</h2>
                <p className="sb-start-desc">
                    Sắp xếp các từ/cụm từ cho sẵn thành câu hoàn chỉnh đúng ngữ pháp.<br />
                    <strong>100% offline</strong> — không tốn API key!
                </p>

                <div className="sb-topic-select">
                    <div className="sb-section-label">📌 Chọn chủ điểm</div>
                    <select
                        value={selectedTopicId}
                        onChange={(e) => setSelectedTopicId(e.target.value)}
                        className="sb-topic-dropdown"
                    >
                        {availableTopicIds.map(tid => {
                            const t = TOPICS.find(x => x.id === tid);
                            const count = countBuildingExercises(tid);
                            return t ? (
                                <option key={tid} value={tid}>
                                    {t.title} ({count} câu)
                                </option>
                            ) : null;
                        })}
                    </select>
                </div>

                <button
                    onClick={startExercise}
                    className="sb-btn primary large"
                    disabled={bankCount === 0}
                >
                    🚀 Bắt đầu luyện tập ({bankCount} câu)
                </button>

                <style>{componentStyles}</style>
            </div>
        );
    }

    // Finished screen
    if (isFinished) {
        const emoji = percentage >= 80 ? '🎉' : percentage >= 50 ? '👍' : '💪';
        return (
            <div className="sb-result">
                <div className="sb-result-emoji">{emoji}</div>
                <h2>Hoàn thành!</h2>
                <div className="sb-result-score">
                    <div className="sb-result-number">{score.correct}/{score.total}</div>
                    <div className="sb-result-label">câu đúng</div>
                    <div className={`sb-result-pct ${percentage >= 70 ? 'good' : percentage >= 50 ? 'ok' : 'low'}`}>
                        {percentage}%
                    </div>
                </div>
                <p className="sb-result-msg">
                    {percentage >= 80
                        ? 'Xuất sắc! Bạn nắm rất vững chủ điểm này.'
                        : percentage >= 50
                            ? 'Khá tốt! Hãy ôn thêm để hoàn thiện hơn nhé.'
                            : 'Cố gắng hơn nữa! Hãy xem lại bài học rồi thử lại.'}
                </p>
                <div className="sb-result-actions">
                    <button onClick={startExercise} className="sb-btn primary">🔄 Làm lại</button>
                    <button onClick={() => { setExercises(null); setIsFinished(false); }} className="sb-btn secondary">📋 Chọn chủ điểm khác</button>
                </div>
                <style>{componentStyles}</style>
            </div>
        );
    }

    // Exercise view
    return (
        <div className="sb-exercise">
            {/* Progress bar */}
            <div className="sb-progress-bar">
                <div className="sb-progress-fill" style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}></div>
            </div>
            <div className="sb-progress-text">
                <span>Câu {currentIndex + 1}/{exercises.length}</span>
                <span className="sb-score-mini">✅ {score.correct} | ❌ {score.total - score.correct}</span>
            </div>

            {current && (
                <div className="sb-card">
                    <div className="sb-badge">🧩 Viết câu hoàn chỉnh</div>

                    {/* Given words */}
                    <div className="sb-words-box">
                        <div className="sb-label">Từ cho sẵn:</div>
                        <div className="sb-words">
                            {current.words.split(' / ').map((word, i) => (
                                <span key={i} className="sb-word-chip">{word}</span>
                            ))}
                        </div>
                    </div>

                    {/* Input area */}
                    <div className="sb-input-area">
                        <label className="sb-label">Viết câu hoàn chỉnh:</label>
                        <textarea
                            value={userAnswer}
                            onChange={e => setUserAnswer(e.target.value)}
                            placeholder="Sắp xếp và viết câu đầy đủ ở đây..."
                            className="sb-textarea"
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
                                className="sb-btn primary"
                            >
                                ✅ Kiểm tra
                            </button>
                        ) : (
                            <button onClick={nextExercise} className="sb-btn primary">
                                {currentIndex < exercises.length - 1 ? '➡️ Câu tiếp theo' : '🏁 Xem kết quả'}
                            </button>
                        )}
                    </div>

                    {/* Result feedback */}
                    {checkResult && (
                        <div className={`sb-feedback ${checkResult.is_correct ? 'correct' : 'wrong'}`}>
                            <div className="sb-feedback-header">
                                {checkResult.is_correct ? '✅ Chính xác!' : '❌ Chưa đúng'}
                            </div>
                            <div className="sb-feedback-body">
                                <div className="sb-feedback-row">
                                    <strong>Câu bạn viết:</strong> {checkResult.student_answer}
                                </div>
                                <div className="sb-feedback-row">
                                    <strong>Đáp án mẫu:</strong> {checkResult.correct_answer}
                                </div>
                                <div className="sb-feedback-row sb-translate">
                                    <strong>Nghĩa:</strong> {checkResult.correct_answer_vi}
                                </div>
                                <div className="sb-grammar-note">
                                    📖 {checkResult.grammar_note}
                                </div>
                                <div className="sb-motivation">
                                    {checkResult.is_correct
                                        ? '💬 Xuất sắc! Tiếp tục phát huy nhé! 🎉'
                                        : '💬 Đừng nản! Mỗi lần sai là một lần học. Cố gắng lên! 💪'}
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
  /* Error */
  .sb-error-box {
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 1.5rem;
    padding: 2rem;
    text-align: center;
  }
  .sb-error-box h3 { color: #991b1b; font-size: 1.25rem; margin-bottom: 0.5rem; }
  .sb-error-box p { color: #dc2626; margin-bottom: 1rem; }

  /* Start Screen */
  .sb-start {
    background: white;
    border-radius: 1.5rem;
    padding: 2.5rem;
    text-align: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    border: 1px solid #e5e7eb;
  }
  .sb-start-icon { font-size: 3rem; margin-bottom: 0.5rem; }
  .sb-start h2 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin: 0 0 0.5rem; }
  .sb-start-desc { color: #64748b; margin-bottom: 1.5rem; line-height: 1.6; }

  .sb-topic-select {
    width: 100%;
    max-width: 500px;
    margin: 0 auto 1.5rem;
  }
  .sb-section-label {
    font-size: 0.8rem;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.625rem;
    text-align: left;
  }
  .sb-topic-dropdown {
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
  .sb-topic-dropdown:focus {
    border-color: #0d9488;
    box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15);
  }

  /* Buttons */
  .sb-btn {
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
  .sb-btn.primary {
    background: linear-gradient(135deg, #0d9488, #0f766e);
    color: white;
    box-shadow: 0 4px 12px rgba(13,148,136,0.3);
  }
  .sb-btn.primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(13,148,136,0.35); }
  .sb-btn.primary:disabled { opacity: 0.6; cursor: not-allowed; }
  .sb-btn.secondary {
    background: #f1f5f9;
    color: #475569;
  }
  .sb-btn.secondary:hover { background: #e2e8f0; }
  .sb-btn.large { padding: 1rem 2rem; font-size: 1.1rem; }

  /* Progress */
  .sb-progress-bar {
    height: 6px;
    background: #e5e7eb;
    border-radius: 3px;
    margin-bottom: 0.5rem;
    overflow: hidden;
  }
  .sb-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #0d9488, #2dd4bf);
    border-radius: 3px;
    transition: width 0.3s ease;
  }
  .sb-progress-text {
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    color: #64748b;
    margin-bottom: 1rem;
  }
  .sb-score-mini { font-weight: 600; }

  /* Exercise Card */
  .sb-card {
    background: white;
    border-radius: 1.5rem;
    padding: 2rem;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    border: 1px solid #e5e7eb;
  }
  .sb-badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 2rem;
    font-size: 0.8rem;
    font-weight: 600;
    margin-bottom: 1rem;
    background: #f0fdfa;
    color: #0f766e;
  }

  /* Words box */
  .sb-words-box {
    background: #f0fdfa;
    border-left: 4px solid #0d9488;
    padding: 1rem 1.25rem;
    border-radius: 0 0.75rem 0.75rem 0;
    margin-bottom: 1.25rem;
  }
  .sb-label {
    font-size: 0.8rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.5rem;
  }
  .sb-words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }
  .sb-word-chip {
    display: inline-block;
    background: white;
    border: 2px solid #99f6e4;
    padding: 0.375rem 0.875rem;
    border-radius: 0.5rem;
    font-size: 1.05rem;
    font-weight: 600;
    color: #0f766e;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    transition: transform 0.15s;
  }
  .sb-word-chip:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(13,148,136,0.15);
  }

  /* Input */
  .sb-input-area {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1rem;
  }
  .sb-textarea {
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
  .sb-textarea:focus { border-color: #0d9488; box-shadow: 0 0 0 3px rgba(13,148,136,0.12); }
  .sb-textarea:disabled { background: #f8fafc; color: #64748b; }

  /* Feedback */
  .sb-feedback {
    margin-top: 1.25rem;
    border-radius: 1rem;
    overflow: hidden;
    animation: sb-slideIn 0.3s ease;
  }
  @keyframes sb-slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .sb-feedback.correct { border: 2px solid #86efac; }
  .sb-feedback.wrong { border: 2px solid #fca5a5; }
  .sb-feedback-header {
    padding: 0.75rem 1rem;
    font-weight: 700;
    font-size: 1rem;
  }
  .sb-feedback.correct .sb-feedback-header { background: #dcfce7; color: #166534; }
  .sb-feedback.wrong .sb-feedback-header { background: #fee2e2; color: #991b1b; }
  .sb-feedback-body { padding: 1rem; background: white; }
  .sb-feedback-row { margin-bottom: 0.625rem; font-size: 0.9rem; color: #374151; line-height: 1.5; }
  .sb-feedback-row strong { color: #1e293b; }
  .sb-translate { color: #64748b; font-style: italic; }
  .sb-grammar-note {
    background: #f0fdfa;
    border: 1px solid #99f6e4;
    padding: 0.625rem 0.875rem;
    border-radius: 0.5rem;
    font-size: 0.85rem;
    color: #0f766e;
    margin: 0.75rem 0;
  }
  .sb-motivation {
    font-style: italic;
    color: #0d9488;
    font-size: 0.9rem;
  }

  /* Result screen */
  .sb-result {
    background: white;
    border-radius: 1.5rem;
    padding: 2.5rem;
    text-align: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    border: 1px solid #e5e7eb;
  }
  .sb-result-emoji { font-size: 3.5rem; margin-bottom: 0.5rem; }
  .sb-result h2 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin: 0 0 1rem; }
  .sb-result-score {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    margin-bottom: 1rem;
  }
  .sb-result-number { font-size: 2.5rem; font-weight: 800; color: #0f766e; }
  .sb-result-label { font-size: 0.9rem; color: #64748b; }
  .sb-result-pct {
    font-size: 1.25rem;
    font-weight: 700;
    padding: 0.25rem 0.75rem;
    border-radius: 0.5rem;
    margin-top: 0.25rem;
  }
  .sb-result-pct.good { background: #dcfce7; color: #166534; }
  .sb-result-pct.ok { background: #fef9c3; color: #854d0e; }
  .sb-result-pct.low { background: #fee2e2; color: #991b1b; }
  .sb-result-msg { color: #64748b; margin-bottom: 1.5rem; line-height: 1.5; }
  .sb-result-actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
`;

export default SentenceBuildingView;
