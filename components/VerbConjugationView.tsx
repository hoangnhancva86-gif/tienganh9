import React, { useState, useMemo, useRef } from 'react';
import { VerbConjugationExercise, TOPICS } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { incrementTopicError } from '../services/progressService';
import { getVerbExercises, countVerbExercises, getAvailableVerbTopicIds } from '../data/verbConjugationBank';

interface Props {
    topicTitle: string;
}

const VerbConjugationView: React.FC<Props> = ({ topicTitle }) => {
    const { profile } = useAuth();
    const [exercises, setExercises] = useState<VerbConjugationExercise[] | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswer, setUserAnswer] = useState('');
    const [checkResult, setCheckResult] = useState<{
        is_correct: boolean;
        student_answer: string;
        correct_answer: string;
        sentence_vi: string;
        grammar_note: string;
    } | null>(null);
    const [isChecking, setIsChecking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [score, setScore] = useState({ correct: 0, total: 0 });
    const [isFinished, setIsFinished] = useState(false);
    const lastStartRef = useRef<number>(0);

    const parentTopicId = useMemo(() => {
        const topic = TOPICS.find(t => t.title === topicTitle);
        return topic?.id || '';
    }, [topicTitle]);

    const availableTopicIds = useMemo(() => getAvailableVerbTopicIds(), []);

    const [selectedTopicId, setSelectedTopicId] = useState<string>(
        availableTopicIds.includes(parentTopicId) ? parentTopicId :
            (availableTopicIds.length > 0 ? availableTopicIds[0] : '')
    );

    const bankCount = useMemo(() => countVerbExercises(selectedTopicId), [selectedTopicId]);

    const normalizeAnswer = (s: string): string => {
        return s.toLowerCase().trim().replace(/\s+/g, ' ').replace(/['']/g, "'").replace(/\.\.\./g, '…').trim();
    };

    const checkAnswer = (student: string, correct: string): boolean => {
        const sNorm = normalizeAnswer(student);
        const cNorm = normalizeAnswer(correct);
        if (sNorm === cNorm) return true;

        // Bỏ dấu "..." ở đầu/cuối (dạng "have ... been")
        const stripDots = (s: string) => s.replace(/\.\.\./g, '').replace(/…/g, '').replace(/\s+/g, ' ').trim();
        if (stripDots(sNorm) === stripDots(cNorm)) return true;

        // Hỗ trợ dạng viết liền: "haven't finished" = "have not finished"
        const expandContractions = (s: string) => s
            .replace(/haven't/gi, 'have not')
            .replace(/hasn't/gi, 'has not')
            .replace(/won't/gi, 'will not')
            .replace(/don't/gi, 'do not')
            .replace(/doesn't/gi, 'does not')
            .replace(/didn't/gi, 'did not')
            .replace(/wasn't/gi, 'was not')
            .replace(/weren't/gi, 'were not')
            .replace(/couldn't/gi, 'could not')
            .replace(/can't/gi, 'cannot');
        const sExp = normalizeAnswer(expandContractions(sNorm));
        const cExp = normalizeAnswer(expandContractions(cNorm));
        if (sExp === cExp) return true;
        if (stripDots(sExp) === stripDots(cExp)) return true;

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

        const bankExercises = getVerbExercises(selectedTopicId);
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
        const isCorrect = checkAnswer(userAnswer, ex.correct_answer);
        setCheckResult({
            is_correct: isCorrect,
            student_answer: userAnswer.trim(),
            correct_answer: ex.correct_answer,
            sentence_vi: ex.sentence_vi,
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

    // Highlight the blank and verb in the sentence
    const renderSentence = (sentence: string) => {
        const parts = sentence.split(/(___)/);
        return parts.map((part, i) =>
            part === '___'
                ? <span key={i} className="vc-blank">______</span>
                : <span key={i}>{part}</span>
        );
    };

    if (error && !exercises) {
        return (
            <div className="vc-error-box">
                <h3>Oops!</h3>
                <p>{error}</p>
                <button onClick={startExercise} className="vc-btn primary">Thử lại</button>
                <style>{componentStyles}</style>
            </div>
        );
    }

    if (!exercises) {
        return (
            <div className="vc-start">
                <div className="vc-start-icon">✏️</div>
                <h2>Chia dạng đúng của động từ</h2>
                <p className="vc-start-desc">
                    Điền dạng đúng của động từ trong ngoặc vào chỗ trống.<br />
                    <strong>100% offline</strong> — không tốn API key!
                </p>
                <div className="vc-topic-select">
                    <div className="vc-section-label">📌 Chọn chủ điểm</div>
                    <select
                        value={selectedTopicId}
                        onChange={(e) => setSelectedTopicId(e.target.value)}
                        className="vc-topic-dropdown"
                    >
                        {availableTopicIds.map(tid => {
                            const t = TOPICS.find(x => x.id === tid);
                            const count = countVerbExercises(tid);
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
                    className="vc-btn primary large"
                    disabled={bankCount === 0}
                >
                    🚀 Bắt đầu luyện tập ({bankCount} câu)
                </button>
                <style>{componentStyles}</style>
            </div>
        );
    }

    if (isFinished) {
        const emoji = percentage >= 80 ? '🎉' : percentage >= 50 ? '👍' : '💪';
        return (
            <div className="vc-result">
                <div className="vc-result-emoji">{emoji}</div>
                <h2>Hoàn thành!</h2>
                <div className="vc-result-score">
                    <div className="vc-result-number">{score.correct}/{score.total}</div>
                    <div className="vc-result-label">câu đúng</div>
                    <div className={`vc-result-pct ${percentage >= 70 ? 'good' : percentage >= 50 ? 'ok' : 'low'}`}>
                        {percentage}%
                    </div>
                </div>
                <p className="vc-result-msg">
                    {percentage >= 80
                        ? 'Xuất sắc! Bạn nắm rất vững chủ điểm này.'
                        : percentage >= 50
                            ? 'Khá tốt! Hãy ôn thêm để hoàn thiện hơn nhé.'
                            : 'Cố gắng hơn nữa! Hãy xem lại bài học rồi thử lại.'}
                </p>
                <div className="vc-result-actions">
                    <button onClick={startExercise} className="vc-btn primary">🔄 Làm lại</button>
                    <button onClick={() => { setExercises(null); setIsFinished(false); }} className="vc-btn secondary">📋 Chọn chủ điểm khác</button>
                </div>
                <style>{componentStyles}</style>
            </div>
        );
    }

    return (
        <div className="vc-exercise">
            <div className="vc-progress-bar">
                <div className="vc-progress-fill" style={{ width: `${((currentIndex + 1) / exercises.length) * 100}%` }}></div>
            </div>
            <div className="vc-progress-text">
                <span>Câu {currentIndex + 1}/{exercises.length}</span>
                <span className="vc-score-mini">✅ {score.correct} | ❌ {score.total - score.correct}</span>
            </div>

            {current && (
                <div className="vc-card">
                    <div className="vc-badge">✏️ Chia dạng đúng của động từ</div>

                    <div className="vc-sentence-box">
                        <div className="vc-label">Điền dạng đúng của động từ trong ngoặc:</div>
                        <div className="vc-sentence">
                            {renderSentence(current.sentence)}
                        </div>
                    </div>

                    <div className="vc-verb-hint">
                        <span className="vc-verb-label">Động từ:</span>
                        <span className="vc-verb-word">{current.verb}</span>
                    </div>

                    <div className="vc-input-area">
                        <label className="vc-label">Đáp án của bạn:</label>
                        <input
                            type="text"
                            value={userAnswer}
                            onChange={e => setUserAnswer(e.target.value)}
                            placeholder="Nhập dạng đúng của động từ..."
                            className="vc-input"
                            disabled={!!checkResult}
                            onKeyDown={e => {
                                if (e.key === 'Enter' && !checkResult) {
                                    e.preventDefault();
                                    handleCheck();
                                }
                            }}
                            autoFocus
                        />
                        {!checkResult ? (
                            <button
                                onClick={handleCheck}
                                disabled={isChecking || !userAnswer.trim()}
                                className="vc-btn primary"
                            >
                                ✅ Kiểm tra
                            </button>
                        ) : (
                            <button onClick={nextExercise} className="vc-btn primary">
                                {currentIndex < exercises.length - 1 ? '➡️ Câu tiếp theo' : '🏁 Xem kết quả'}
                            </button>
                        )}
                    </div>

                    {checkResult && (
                        <div className={`vc-feedback ${checkResult.is_correct ? 'correct' : 'wrong'}`}>
                            <div className="vc-feedback-header">
                                {checkResult.is_correct ? '✅ Chính xác!' : '❌ Chưa đúng'}
                            </div>
                            <div className="vc-feedback-body">
                                <div className="vc-feedback-row">
                                    <strong>Bạn điền:</strong> {checkResult.student_answer}
                                </div>
                                <div className="vc-feedback-row">
                                    <strong>Đáp án đúng:</strong> <span className="vc-correct-highlight">{checkResult.correct_answer}</span>
                                </div>
                                <div className="vc-feedback-row vc-full-sentence">
                                    <strong>Câu hoàn chỉnh:</strong> {current.sentence.replace('___', checkResult.correct_answer)}
                                </div>
                                <div className="vc-feedback-row vc-translate">
                                    <strong>Nghĩa:</strong> {checkResult.sentence_vi}
                                </div>
                                <div className="vc-grammar-note">
                                    📖 {checkResult.grammar_note}
                                </div>
                                <div className="vc-motivation">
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
  .vc-error-box {
    background: #fef2f2; border: 1px solid #fecaca; border-radius: 1.5rem; padding: 2rem; text-align: center;
  }
  .vc-error-box h3 { color: #991b1b; font-size: 1.25rem; margin-bottom: 0.5rem; }
  .vc-error-box p { color: #dc2626; margin-bottom: 1rem; }

  .vc-start {
    background: white; border-radius: 1.5rem; padding: 2.5rem; text-align: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06); border: 1px solid #e5e7eb;
  }
  .vc-start-icon { font-size: 3rem; margin-bottom: 0.5rem; }
  .vc-start h2 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin: 0 0 0.5rem; }
  .vc-start-desc { color: #64748b; margin-bottom: 1.5rem; line-height: 1.6; }

  .vc-topic-select { width: 100%; max-width: 500px; margin: 0 auto 1.5rem; }
  .vc-section-label {
    font-size: 0.8rem; font-weight: 700; color: #64748b; text-transform: uppercase;
    letter-spacing: 0.05em; margin-bottom: 0.625rem; text-align: left;
  }
  .vc-topic-dropdown {
    width: 100%; padding: 0.875rem 1rem; border: 2px solid #e5e7eb; border-radius: 0.75rem;
    font-size: 0.95rem; font-family: inherit; font-weight: 600; color: #1e293b;
    background: white; cursor: pointer; transition: all 0.2s; outline: none; appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 0.75rem center; background-size: 1.5rem;
  }
  .vc-topic-dropdown:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.15); }

  .vc-btn {
    padding: 0.75rem 1.5rem; border: none; border-radius: 0.75rem; font-weight: 700;
    font-family: inherit; cursor: pointer; transition: all 0.2s; display: inline-flex;
    align-items: center; gap: 0.5rem; font-size: 0.95rem;
  }
  .vc-btn.primary {
    background: linear-gradient(135deg, #7c3aed, #6d28d9); color: white;
    box-shadow: 0 4px 12px rgba(124,58,237,0.3);
  }
  .vc-btn.primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(124,58,237,0.35); }
  .vc-btn.primary:disabled { opacity: 0.6; cursor: not-allowed; }
  .vc-btn.secondary { background: #f1f5f9; color: #475569; }
  .vc-btn.secondary:hover { background: #e2e8f0; }
  .vc-btn.large { padding: 1rem 2rem; font-size: 1.1rem; }

  .vc-progress-bar { height: 6px; background: #e5e7eb; border-radius: 3px; margin-bottom: 0.5rem; overflow: hidden; }
  .vc-progress-fill {
    height: 100%; background: linear-gradient(90deg, #7c3aed, #a78bfa);
    border-radius: 3px; transition: width 0.3s ease;
  }
  .vc-progress-text {
    display: flex; justify-content: space-between; font-size: 0.85rem; color: #64748b; margin-bottom: 1rem;
  }
  .vc-score-mini { font-weight: 600; }

  .vc-card {
    background: white; border-radius: 1.5rem; padding: 2rem;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06); border: 1px solid #e5e7eb;
  }
  .vc-badge {
    display: inline-block; padding: 0.25rem 0.75rem; border-radius: 2rem;
    font-size: 0.8rem; font-weight: 600; margin-bottom: 1rem;
    background: #f5f3ff; color: #6d28d9;
  }

  .vc-sentence-box {
    background: #f5f3ff; border-left: 4px solid #7c3aed; padding: 1rem 1.25rem;
    border-radius: 0 0.75rem 0.75rem 0; margin-bottom: 1rem;
  }
  .vc-label {
    font-size: 0.8rem; font-weight: 600; color: #64748b; text-transform: uppercase;
    letter-spacing: 0.05em; margin-bottom: 0.5rem;
  }
  .vc-sentence { font-size: 1.15rem; font-weight: 500; color: #1e293b; line-height: 1.8; }
  .vc-blank {
    display: inline-block; border-bottom: 3px solid #7c3aed; color: #7c3aed;
    font-weight: 700; padding: 0 0.25rem; min-width: 5rem; text-align: center;
    margin: 0 0.15rem;
  }

  .vc-verb-hint {
    display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;
    padding: 0.5rem 0;
  }
  .vc-verb-label { font-size: 0.85rem; color: #64748b; font-weight: 600; }
  .vc-verb-word {
    display: inline-block; background: linear-gradient(135deg, #7c3aed, #6d28d9);
    color: white; padding: 0.375rem 1rem; border-radius: 0.5rem;
    font-size: 1.1rem; font-weight: 700; letter-spacing: 0.02em;
    box-shadow: 0 2px 8px rgba(124,58,237,0.25);
  }

  .vc-input-area { display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem; }
  .vc-input {
    width: 100%; padding: 0.875rem 1rem; border: 2px solid #e5e7eb; border-radius: 0.75rem;
    font-size: 1.05rem; font-family: inherit; outline: none; transition: border-color 0.2s;
    box-sizing: border-box; font-weight: 500;
  }
  .vc-input:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.12); }
  .vc-input:disabled { background: #f8fafc; color: #64748b; }

  .vc-feedback {
    margin-top: 1.25rem; border-radius: 1rem; overflow: hidden;
    animation: vc-slideIn 0.3s ease;
  }
  @keyframes vc-slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .vc-feedback.correct { border: 2px solid #86efac; }
  .vc-feedback.wrong { border: 2px solid #fca5a5; }
  .vc-feedback-header { padding: 0.75rem 1rem; font-weight: 700; font-size: 1rem; }
  .vc-feedback.correct .vc-feedback-header { background: #dcfce7; color: #166534; }
  .vc-feedback.wrong .vc-feedback-header { background: #fee2e2; color: #991b1b; }
  .vc-feedback-body { padding: 1rem; background: white; }
  .vc-feedback-row { margin-bottom: 0.625rem; font-size: 0.9rem; color: #374151; line-height: 1.5; }
  .vc-feedback-row strong { color: #1e293b; }
  .vc-correct-highlight { color: #16a34a; font-weight: 700; }
  .vc-full-sentence { color: #1e293b; font-style: italic; }
  .vc-translate { color: #64748b; font-style: italic; }
  .vc-grammar-note {
    background: #f5f3ff; border: 1px solid #ddd6fe; padding: 0.625rem 0.875rem;
    border-radius: 0.5rem; font-size: 0.85rem; color: #6d28d9; margin: 0.75rem 0;
  }
  .vc-motivation { font-style: italic; color: #7c3aed; font-size: 0.9rem; }

  .vc-result {
    background: white; border-radius: 1.5rem; padding: 2.5rem; text-align: center;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06); border: 1px solid #e5e7eb;
  }
  .vc-result-emoji { font-size: 3.5rem; margin-bottom: 0.5rem; }
  .vc-result h2 { font-size: 1.75rem; font-weight: 700; color: #1e293b; margin: 0 0 1rem; }
  .vc-result-score { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; margin-bottom: 1rem; }
  .vc-result-number { font-size: 2.5rem; font-weight: 800; color: #6d28d9; }
  .vc-result-label { font-size: 0.9rem; color: #64748b; }
  .vc-result-pct { font-size: 1.25rem; font-weight: 700; padding: 0.25rem 0.75rem; border-radius: 0.5rem; margin-top: 0.25rem; }
  .vc-result-pct.good { background: #dcfce7; color: #166534; }
  .vc-result-pct.ok { background: #fef9c3; color: #854d0e; }
  .vc-result-pct.low { background: #fee2e2; color: #991b1b; }
  .vc-result-msg { color: #64748b; margin-bottom: 1.5rem; line-height: 1.5; }
  .vc-result-actions { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; }
`;

export default VerbConjugationView;
