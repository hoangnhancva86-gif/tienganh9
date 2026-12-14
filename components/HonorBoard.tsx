
import React, { useState, useEffect } from 'react';
import { database } from '../services/firebase';
import { ref, get } from 'firebase/database';
import { getVnDayKey } from '../services/progressService';

interface HonorStudent {
  uid: string;
  fullName: string;
  className: string;
  quizCount: number;
  avgScore: number;
  totalCorrect: number;
  totalQuestions: number;
  bestTopic: string;
}

const HonorBoard: React.FC = () => {
  const [topStudents, setTopStudents] = useState<HonorStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [todayDate, setTodayDate] = useState('');

  useEffect(() => {
    const fetchTodayHonor = async () => {
      setIsLoading(true);
      try {
        const now = new Date();
        setTodayDate(now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }));

        // Chỉ đọc bảng vinh danh của ngày hôm nay (giờ VN) — không đọc dữ liệu riêng của học sinh
        const feedSnap = await get(ref(database, `honorFeed/${getVnDayKey()}`));
        if (!feedSnap.exists()) { setTopStudents([]); setIsLoading(false); return; }

        const studentMap: Record<string, HonorStudent> = {};
        const byUid: Record<string, any[]> = {};
        Object.values(feedSnap.val()).forEach((entry: any) => {
          if (!entry || !entry.uid) return;
          (byUid[entry.uid] = byUid[entry.uid] || []).push(entry);
        });

        Object.entries(byUid).forEach(([uid, todayQuizzes]) => {
          const user = { fullName: todayQuizzes[0].fullName, className: todayQuizzes[0].className };

          const totalCorrect = todayQuizzes.reduce((sum: number, q: any) => sum + (q.score || 0), 0);
          const totalQuestions = todayQuizzes.reduce((sum: number, q: any) => sum + (q.totalQuestions || 0), 0);
          const avgScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

          // Topic có điểm cao nhất
          let bestTopic = '';
          let bestScore = -1;
          todayQuizzes.forEach((q: any) => {
            const score = q.totalQuestions > 0 ? (q.score / q.totalQuestions) * 100 : 0;
            if (score > bestScore) {
              bestScore = score;
              bestTopic = q.topicTitle || '';
            }
          });

          studentMap[uid] = {
            uid,
            fullName: user.fullName || 'Unknown',
            className: user.className || '',
            quizCount: todayQuizzes.length,
            avgScore,
            totalCorrect,
            totalQuestions,
            bestTopic: bestTopic.length > 30 ? bestTopic.substring(0, 30) + '...' : bestTopic
          };
        });

        // Xếp hạng: ưu tiên avgScore > quizCount
        const ranked = Object.values(studentMap)
          .filter(s => s.avgScore >= 50) // Chỉ vinh danh HS đạt >= 50%
          .sort((a, b) => {
            if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
            return b.quizCount - a.quizCount;
          })
          .slice(0, 10); // Top 10

        setTopStudents(ranked);
      } catch (err) {
        console.error('Error fetching honor board:', err);
      }
      setIsLoading(false);
    };

    fetchTodayHonor();

    // Auto refresh mỗi 3 phút
    const interval = setInterval(fetchTodayHonor, 3 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getMedalEmoji = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

  const getMedalClass = (index: number) => {
    if (index === 0) return 'honor-gold';
    if (index === 1) return 'honor-silver';
    if (index === 2) return 'honor-bronze';
    return '';
  };

  if (isLoading) {
    return (
      <div className="honor-board">
        <div className="honor-header">
          <span className="honor-trophy">🏆</span>
          <h2>Bảng Vinh Danh Hôm Nay</h2>
        </div>
        <div className="honor-loading">
          <div className="honor-pulse"></div>
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="honor-board">
      <div className="honor-header">
        <span className="honor-trophy">🏆</span>
        <div>
          <h2>Bảng Vinh Danh Hôm Nay</h2>
          <p className="honor-date">{todayDate}</p>
        </div>
      </div>

      {topStudents.length === 0 ? (
        <div className="honor-empty">
          <span className="honor-empty-icon">📚</span>
          <p>Chưa có học sinh nào làm quiz hôm nay.</p>
          <p className="honor-empty-sub">Hãy là người đầu tiên lên Bảng Vinh Danh!</p>
        </div>
      ) : (
        <div className="honor-list">
          {topStudents.map((student, index) => (
            <div key={student.uid} className={`honor-item ${getMedalClass(index)}`}>
              <div className="honor-rank">
                <span className="honor-medal">{getMedalEmoji(index)}</span>
              </div>
              <div className="honor-info">
                <div className="honor-name">{student.fullName}</div>
                <div className="honor-class">{student.className}</div>
              </div>
              <div className="honor-stats">
                <div className="honor-score-badge" data-score={student.avgScore >= 80 ? 'high' : student.avgScore >= 60 ? 'mid' : 'low'}>
                  {student.avgScore}%
                </div>
                <div className="honor-detail">
                  {student.totalCorrect}/{student.totalQuestions} đúng · {student.quizCount} quiz
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .honor-board {
          background: linear-gradient(135deg, #fefce8 0%, #fff7ed 50%, #fef3c7 100%);
          border: 2px solid #fbbf24;
          border-radius: 1.5rem;
          padding: 1.5rem;
          margin-bottom: 2rem;
          position: relative;
          overflow: hidden;
        }
        .honor-board::before {
          content: '';
          position: absolute;
          top: -50px; right: -50px;
          width: 150px; height: 150px;
          background: radial-gradient(circle, rgba(251,191,36,0.15) 0%, transparent 70%);
          border-radius: 50%;
        }
        .honor-board::after {
          content: '';
          position: absolute;
          bottom: -30px; left: -30px;
          width: 100px; height: 100px;
          background: radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%);
          border-radius: 50%;
        }
        .honor-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
          position: relative;
          z-index: 1;
        }
        .honor-trophy {
          font-size: 2.5rem;
          animation: trophy-bounce 2s ease-in-out infinite;
        }
        @keyframes trophy-bounce {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          25% { transform: translateY(-4px) rotate(-3deg); }
          75% { transform: translateY(-2px) rotate(3deg); }
        }
        .honor-header h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #b45309, #d97706);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .honor-date {
          margin: 0;
          font-size: 0.8rem;
          color: #92400e;
          opacity: 0.7;
          text-transform: capitalize;
        }
        .honor-loading {
          text-align: center;
          padding: 2rem 0;
          color: #92400e;
        }
        .honor-pulse {
          width: 40px; height: 40px;
          margin: 0 auto 0.75rem;
          border: 3px solid #fbbf24;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .honor-empty {
          text-align: center;
          padding: 1.5rem 0;
          position: relative;
          z-index: 1;
        }
        .honor-empty-icon {
          font-size: 2.5rem;
          display: block;
          margin-bottom: 0.5rem;
        }
        .honor-empty p {
          margin: 0;
          color: #92400e;
          font-weight: 600;
        }
        .honor-empty-sub {
          font-weight: 400 !important;
          font-size: 0.85rem;
          opacity: 0.7;
          margin-top: 0.25rem !important;
        }
        .honor-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          position: relative;
          z-index: 1;
        }
        .honor-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          background: rgba(255,255,255,0.7);
          border-radius: 1rem;
          border: 1px solid rgba(251,191,36,0.2);
          transition: all 0.2s;
          backdrop-filter: blur(4px);
        }
        .honor-item:hover {
          transform: translateX(4px);
          box-shadow: 0 4px 12px rgba(251,191,36,0.15);
        }
        .honor-item.honor-gold {
          background: linear-gradient(135deg, rgba(251,191,36,0.15), rgba(245,158,11,0.1));
          border-color: #fbbf24;
          box-shadow: 0 2px 12px rgba(251,191,36,0.2);
        }
        .honor-item.honor-silver {
          background: linear-gradient(135deg, rgba(148,163,184,0.15), rgba(203,213,225,0.1));
          border-color: #94a3b8;
        }
        .honor-item.honor-bronze {
          background: linear-gradient(135deg, rgba(180,83,9,0.08), rgba(217,119,6,0.05));
          border-color: #d97706;
        }
        .honor-rank {
          width: 36px; height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          font-weight: 800;
          flex-shrink: 0;
        }
        .honor-medal { font-size: 1.5rem; }
        .honor-item:not(.honor-gold):not(.honor-silver):not(.honor-bronze) .honor-rank {
          background: #f1f5f9;
          border-radius: 50%;
          font-size: 0.8rem;
          color: #64748b;
        }
        .honor-info {
          flex: 1;
          min-width: 0;
        }
        .honor-name {
          font-weight: 700;
          color: #1e293b;
          font-size: 0.95rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .honor-class {
          font-size: 0.75rem;
          color: #64748b;
          font-weight: 500;
        }
        .honor-stats {
          text-align: right;
          flex-shrink: 0;
        }
        .honor-score-badge {
          display: inline-block;
          padding: 0.125rem 0.625rem;
          border-radius: 1rem;
          font-weight: 800;
          font-size: 0.9rem;
        }
        .honor-score-badge[data-score="high"] {
          background: #ecfdf5;
          color: #059669;
        }
        .honor-score-badge[data-score="mid"] {
          background: #fffbeb;
          color: #d97706;
        }
        .honor-score-badge[data-score="low"] {
          background: #fef2f2;
          color: #dc2626;
        }
        .honor-detail {
          font-size: 0.7rem;
          color: #94a3b8;
          margin-top: 0.125rem;
        }
        .honor-gold .honor-name { 
          background: linear-gradient(135deg, #b45309, #d97706);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        @media (max-width: 480px) {
          .honor-board { padding: 1rem; }
          .honor-item { padding: 0.5rem 0.75rem; gap: 0.5rem; }
          .honor-name { font-size: 0.85rem; }
          .honor-detail { display: none; }
        }
      `}</style>
    </div>
  );
};

export default HonorBoard;
