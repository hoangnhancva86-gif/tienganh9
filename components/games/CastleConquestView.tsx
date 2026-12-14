import React, { useState, useEffect } from 'react';
import { GameQuestion, GameMode } from '../../types';
import { getGameQuestions } from '../../services/gameService';

interface CastleConquestViewProps {
  topicId: string;
  gameMode: GameMode;
  onFinishGame: (xpEarned: number, isWin: boolean) => void;
  onBackToHub: () => void;
}

export const CastleConquestView: React.FC<CastleConquestViewProps> = ({
  topicId,
  gameMode,
  onFinishGame,
  onBackToHub
}) => {
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [p1Hp, setP1Hp] = useState(100);
  const [p2Hp, setP2Hp] = useState(100);
  const [p1Shield, setP1Shield] = useState(false);
  const [p2Shield, setP2Shield] = useState(false);
  const [p1Charge, setP1Charge] = useState(0); // Max 3 charges for special skill
  const [p2Charge, setP2Charge] = useState(0);
  const [currentTurn, setCurrentTurn] = useState<'p1' | 'p2'>('p1');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [battleLog, setBattleLog] = useState<string[]>([
    '⚔️ Trận chiến Chiếm Lâu Đài bắt đầu! Đội nào làm sập Lâu đài đối thủ trước sẽ chiến thắng!'
  ]);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'p1' | 'p2' | null>(null);
  const [nextSkillDouble, setNextSkillDouble] = useState(false);

  useEffect(() => {
    const qList = getGameQuestions(topicId, 25);
    setQuestions(qList);
  }, [topicId]);

  const currentQ = questions[qIndex] || null;

  const logMessage = (msg: string) => {
    setBattleLog(prev => [msg, ...prev.slice(0, 4)]);
  };

  // AI Turn Handling
  useEffect(() => {
    if (gameOver || !currentQ) return;

    if (currentTurn === 'p2' && gameMode === 'vs_ai') {
      const timer = setTimeout(() => {
        const isAiCorrect = Math.random() < 0.70; // 70% AI correct rate
        const chosenIdx = isAiCorrect ? currentQ.correctIndex : (currentQ.correctIndex + 1) % 4;
        
        if (isAiCorrect) {
          let dmg = 15;
          if (p2Charge >= 3 && Math.random() > 0.5) { // AI uses double attack skill
            dmg = 30;
            setP2Charge(0);
            logMessage('💥 AI kích hoạt kỹ năng Đòn đánh chí mạng (30 DMG)!');
          }

          if (p1Shield) {
            setP1Shield(false);
            logMessage('🛡️ Lâu đài của bạn đã đỡ thành công đòn đánh của AI!');
          } else {
            setP1Hp(prev => {
              const next = Math.max(0, prev - dmg);
              if (next === 0) triggerGameOver('p2');
              return next;
            });
            logMessage(`🤖 AI trả lời ĐÚNG! Lâu đài bạn bị gây -${dmg} HP!`);
          }
          setP2Charge(prev => Math.min(3, prev + 1));
        } else {
          setP1Hp(prev => Math.max(0, prev - 5));
          logMessage('🤖 AI trả lời SAI! Lâu đài AI tự tổn hại -5 HP!');
        }

        // Advance to next question & switch turn back to P1
        setTimeout(() => {
          setQIndex(prev => (prev + 1) % questions.length);
          setCurrentTurn('p1');
          setSelectedOption(null);
          setIsAnswered(false);
        }, 1200);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [currentTurn, gameMode, gameOver, currentQ, p1Shield, p2Charge]);

  const handleSelectAnswer = (index: number) => {
    if (isAnswered || gameOver || !currentQ) return;

    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctIndex;
    const isP1 = currentTurn === 'p1';
    const attackerName = isP1 ? 'Bạn' : (gameMode === 'vs_ai' ? 'AI' : 'Người chơi 2');

    if (isCorrect) {
      let dmg = 15;
      if (isP1 && nextSkillDouble) {
        dmg = 30;
        setNextSkillDouble(false);
        logMessage('⚡ Đòn đánh Double Damage gây 30 HP sát thương!');
      }

      if (isP1) {
        if (p2Shield) {
          setP2Shield(false);
          logMessage(`🛡️ Lâu đài ${gameMode === 'vs_ai' ? 'AI' : 'Người chơi 2'} đã dùng khiên đỡ đòn!`);
        } else {
          setP2Hp(prev => {
            const next = Math.max(0, prev - dmg);
            if (next === 0) triggerGameOver('p1');
            return next;
          });
          logMessage(`✨ ${attackerName} trả lời CHÍNH XÁC! Gây -${dmg} HP cho lâu đài đối thủ!`);
        }
        setP1Charge(prev => Math.min(3, prev + 1));
      } else {
        if (p1Shield) {
          setP1Shield(false);
          logMessage('🛡️ Lâu đài của bạn đã dùng khiên đỡ đòn!');
        } else {
          setP1Hp(prev => {
            const next = Math.max(0, prev - dmg);
            if (next === 0) triggerGameOver('p2');
            return next;
          });
          logMessage(`✨ ${attackerName} trả lời CHÍNH XÁC! Gây -${dmg} HP cho lâu đài bạn!`);
        }
        setP2Charge(prev => Math.min(3, prev + 1));
      }
    } else {
      if (isP1) {
        setP1Hp(prev => Math.max(0, prev - 5));
        logMessage(`❌ ${attackerName} trả lời SAI! Lâu đài bị giảm -5 HP phòng thủ!`);
      } else {
        setP2Hp(prev => Math.max(0, prev - 5));
        logMessage(`❌ ${attackerName} trả lời SAI! Lâu đài bị giảm -5 HP phòng thủ!`);
      }
    }

    // Delay before next turn
    setTimeout(() => {
      setQIndex(prev => (prev + 1) % questions.length);
      setSelectedOption(null);
      setIsAnswered(false);
      setCurrentTurn(isP1 ? 'p2' : 'p1');
    }, 1500);
  };

  const useP1Skill = (skillType: 'shield' | 'heal' | 'double') => {
    if (p1Charge < 2 || currentTurn !== 'p1' || isAnswered || gameOver) return;

    if (skillType === 'shield') {
      setP1Shield(true);
      setP1Charge(prev => prev - 2);
      logMessage('🛡️ Bạn kích hoạt KHIÊN PHÒNG THỦ! Miễn nhiễm 1 đòn tấn công kế tiếp!');
    } else if (skillType === 'heal') {
      setP1Hp(prev => Math.min(100, prev + 25));
      setP1Charge(prev => prev - 2);
      logMessage('💊 Bạn sử dụng THUỐC HỒI MÁU! Lâu đài được hồi +25 HP!');
    } else if (skillType === 'double') {
      setNextSkillDouble(true);
      setP1Charge(prev => prev - 2);
      logMessage('⚔️ Bạn gồng NĂNG LƯỢNG x2! Đòn đánh đúng tiếp theo sẽ gây 30 HP sát thương!');
    }
  };

  const triggerGameOver = (winPlayer: 'p1' | 'p2') => {
    setGameOver(true);
    setWinner(winPlayer);
    const xp = winPlayer === 'p1' ? 120 : 40;
    onFinishGame(xp, winPlayer === 'p1');
  };

  if (!currentQ) {
    return (
      <div className="flex items-center justify-center p-12 text-amber-800 font-bold">
        Đang tải câu hỏi chiến trận...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex justify-between items-center bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-amber-200 shadow-sm">
        <button
          onClick={onBackToHub}
          className="flex items-center gap-2 text-amber-800 font-semibold hover:text-amber-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Thoát Game
        </button>
        <span className="text-sm font-bold bg-amber-100 text-amber-900 px-4 py-1.5 rounded-full border border-amber-300">
          🏰 Chiếm Lâu Đài HP
        </span>
      </div>

      {/* Battlefield Visual Representation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Player 1 Castle */}
        <div className={`p-6 rounded-3xl border-2 transition-all ${
          currentTurn === 'p1'
            ? 'bg-gradient-to-b from-blue-50 to-indigo-50 border-blue-400 shadow-lg ring-4 ring-blue-100'
            : 'bg-white/90 border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="text-3xl">🏰</div>
              <div>
                <h3 className="font-bold text-slate-800">Lâu đài Bạn (P1)</h3>
                {p1Shield && <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-md">🛡️ Có Khiên</span>}
              </div>
            </div>
            <span className="text-xl font-extrabold text-blue-600">{p1Hp}/100 HP</span>
          </div>

          {/* HP Bar */}
          <div className="w-full bg-slate-200 h-5 rounded-full overflow-hidden border border-slate-300 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                p1Hp > 50 ? 'bg-gradient-to-r from-emerald-400 to-green-500' : p1Hp > 25 ? 'bg-gradient-to-r from-amber-400 to-yellow-500' : 'bg-gradient-to-r from-rose-500 to-red-600'
              }`}
              style={{ width: `${p1Hp}%` }}
            />
          </div>

          {/* Skills Bar */}
          <div className="mt-4 pt-3 border-t border-slate-200">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Năng lượng Skill: {p1Charge}/3⚡
            </p>
            <div className="flex gap-2">
              <button
                disabled={p1Charge < 2 || currentTurn !== 'p1' || p1Shield || isAnswered}
                onClick={() => useP1Skill('shield')}
                className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                🛡️ Khiên (2⚡)
              </button>
              <button
                disabled={p1Charge < 2 || currentTurn !== 'p1' || p1Hp >= 100 || isAnswered}
                onClick={() => useP1Skill('heal')}
                className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                💊 Hồi +25HP (2⚡)
              </button>
              <button
                disabled={p1Charge < 2 || currentTurn !== 'p1' || nextSkillDouble || isAnswered}
                onClick={() => useP1Skill('double')}
                className="flex-1 py-1.5 text-xs font-bold rounded-xl bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm transition-all"
              >
                ⚔️ Sát thương x2 (2⚡)
              </button>
            </div>
          </div>
        </div>

        {/* Player 2 / AI Castle */}
        <div className={`p-6 rounded-3xl border-2 transition-all ${
          currentTurn === 'p2'
            ? 'bg-gradient-to-b from-rose-50 to-orange-50 border-rose-400 shadow-lg ring-4 ring-rose-100'
            : 'bg-white/90 border-slate-200'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="text-3xl">{gameMode === 'vs_ai' ? '🤖' : '🏰'}</div>
              <div>
                <h3 className="font-bold text-slate-800">{gameMode === 'vs_ai' ? 'Lâu đài AI Máy' : 'Lâu đài Đội 2'}</h3>
                {p2Shield && <span className="text-xs font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-md">🛡️ Có Khiên</span>}
              </div>
            </div>
            <span className="text-xl font-extrabold text-rose-600">{p2Hp}/100 HP</span>
          </div>

          {/* HP Bar */}
          <div className="w-full bg-slate-200 h-5 rounded-full overflow-hidden border border-slate-300 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                p2Hp > 50 ? 'bg-gradient-to-r from-emerald-400 to-green-500' : p2Hp > 25 ? 'bg-gradient-to-r from-amber-400 to-yellow-500' : 'bg-gradient-to-r from-rose-500 to-red-600'
              }`}
              style={{ width: `${p2Hp}%` }}
            />
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 text-xs font-medium text-slate-500">
            Năng lượng AI: {p2Charge}/3⚡
          </div>
        </div>
      </div>

      {/* Game Logs */}
      <div className="bg-slate-900 text-slate-200 p-4 rounded-2xl text-sm space-y-1 font-mono border border-slate-800 shadow-inner">
        {battleLog.map((log, index) => (
          <div key={index} className={index === 0 ? 'text-amber-300 font-semibold' : 'opacity-70'}>
            {log}
          </div>
        ))}
      </div>

      {/* Question Card & Action Area */}
      {!gameOver ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-100 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full">
              📌 {currentQ.topicTitle}
            </span>
            <span className="text-sm font-bold text-slate-600">
              Lượt đánh: <strong className={currentTurn === 'p1' ? 'text-blue-600' : 'text-rose-600'}>
                {currentTurn === 'p1' ? 'Bạn (Player 1)' : (gameMode === 'vs_ai' ? 'AI Bot' : 'Người chơi 2')}
              </strong>
            </span>
          </div>

          <div className="text-lg sm:text-xl font-extrabold text-slate-800 leading-relaxed">
            {currentQ.question}
          </div>

          {/* Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentQ.options.map((opt, idx) => {
              let btnClass = "p-4 text-left font-semibold rounded-2xl border-2 transition-all text-slate-700 bg-slate-50 border-slate-200 hover:bg-amber-50 hover:border-amber-400";
              
              if (selectedOption === idx) {
                if (idx === currentQ.correctIndex) {
                  btnClass = "p-4 text-left font-bold rounded-2xl border-2 bg-emerald-500 text-white border-emerald-600 shadow-md";
                } else {
                  btnClass = "p-4 text-left font-bold rounded-2xl border-2 bg-rose-500 text-white border-rose-600 shadow-md";
                }
              } else if (isAnswered && idx === currentQ.correctIndex) {
                btnClass = "p-4 text-left font-bold rounded-2xl border-2 bg-emerald-500 text-white border-emerald-600 shadow-md";
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswered || (currentTurn === 'p2' && gameMode === 'vs_ai')}
                  onClick={() => handleSelectAnswer(idx)}
                  className={btnClass}
                >
                  <span className="inline-block w-7 h-7 text-center leading-7 rounded-lg bg-white/20 mr-2 text-sm font-bold">
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-sm text-amber-900 font-medium animate-fadeIn">
              💡 <strong>Giải thích:</strong> {currentQ.explanation}
            </div>
          )}
        </div>
      ) : (
        /* Game Over Modal Screen */
        <div className="bg-white rounded-3xl p-8 text-center shadow-2xl border-4 border-amber-300 space-y-6">
          <div className="text-6xl animate-bounce">
            {winner === 'p1' ? '🏆' : '💀'}
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800">
            {winner === 'p1' ? 'BẠN ĐÃ CHIẾN THẮNG!' : 'LÂU ĐÀI CỦA BẠN ĐÃ SẬP!'}
          </h2>
          <p className="text-slate-600 text-lg font-medium">
            {winner === 'p1'
              ? 'Chúc mừng bạn đã tiêu diệt đối thủ bằng sự am hiểu ngữ pháp Tiếng Anh xuất sắc!'
              : 'Đừng nản lòng, hãy ôn tập lại và chinh phục trận đấu tiếp theo!'}
          </p>

          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 px-6 py-3 rounded-full font-bold text-lg">
            ⚡ Thưởng: {winner === 'p1' ? '+120 XP' : '+40 XP'}
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setGameOver(false);
                setP1Hp(100);
                setP2Hp(100);
                setP1Charge(0);
                setP2Charge(0);
                setWinner(null);
                setQIndex(0);
                setCurrentTurn('p1');
              }}
              className="px-6 py-3 rounded-2xl font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-200 transition-transform hover:scale-105"
            >
              🔄 Chơi Trận Mới
            </button>
            <button
              onClick={onBackToHub}
              className="px-6 py-3 rounded-2xl font-bold bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors"
            >
              🏠 Về Menu Game
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
