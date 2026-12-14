import React, { useState, useEffect } from 'react';
import { GameQuestion, GameMode } from '../../types';
import { getGameQuestions } from '../../services/gameService';

interface RaceToFinishViewProps {
  topicId: string;
  gameMode: GameMode;
  onFinishGame: (xpEarned: number, isWin: boolean) => void;
  onBackToHub: () => void;
}

export const RaceToFinishView: React.FC<RaceToFinishViewProps> = ({
  topicId,
  gameMode,
  onFinishGame,
  onBackToHub
}) => {
  const TOTAL_TILES = 25;
  const [p1Pos, setP1Pos] = useState(0);
  const [p2Pos, setP2Pos] = useState(0);
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [currentTurn, setCurrentTurn] = useState<'p1' | 'p2'>('p1');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [raceLog, setRaceLog] = useState<string[]>([
    '🏃 Đua Đến Đích! Ai chạm mốc ô 25 trước sẽ giành cúp vô địch!'
  ]);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'p1' | 'p2' | null>(null);

  useEffect(() => {
    const qList = getGameQuestions(topicId, 30);
    setQuestions(qList);
  }, [topicId]);

  const currentQ = questions[qIndex] || null;

  const logMessage = (msg: string) => {
    setRaceLog(prev => [msg, ...prev.slice(0, 3)]);
  };

  // Special tile effects (Boost, Trap, Swap)
  const applyTileEffects = (pos: number, isP1: boolean): number => {
    let finalPos = pos;

    // Special tiles: 5, 10, 15, 20
    if (pos === 5 || pos === 15) { // 🚀 Boost
      finalPos = Math.min(TOTAL_TILES, pos + 3);
      logMessage(`🚀 ${isP1 ? 'Bạn' : 'Đối thủ'} dẫm vào ô TĂNG TỐC! Nhảy vọt +3 ô!`);
    } else if (pos === 10 || pos === 20) { // 🕳️ Trap
      finalPos = Math.max(0, pos - 2);
      logMessage(`🕳️ ${isP1 ? 'Bạn' : 'Đối thủ'} sập BẪY! Lùi lại -2 ô!`);
    }

    return finalPos;
  };

  // AI Turn handler
  useEffect(() => {
    if (gameOver || currentTurn !== 'p2' || gameMode !== 'vs_ai' || !currentQ) return;

    const timer = setTimeout(() => {
      const isAiCorrect = Math.random() < 0.65; // 65% AI accuracy
      if (isAiCorrect) {
        let newPos = Math.min(TOTAL_TILES, p2Pos + 2);
        newPos = applyTileEffects(newPos, false);
        setP2Pos(newPos);
        logMessage(`🤖 AI trả lời ĐÚNG! Tiến lên ô #${newPos}`);

        if (newPos >= TOTAL_TILES) {
          triggerGameOver('p2');
          return;
        }
      } else {
        const newPos = Math.max(0, p2Pos - 1);
        setP2Pos(newPos);
        logMessage('🤖 AI trả lời SAI! Mất lượt và bị lùi -1 ô!');
      }

      setTimeout(() => {
        setQIndex(prev => (prev + 1) % questions.length);
        setCurrentTurn('p1');
        setSelectedOption(null);
        setIsAnswered(false);
      }, 1400);
    }, 1200);

    return () => clearTimeout(timer);
  }, [currentTurn, gameMode, gameOver, currentQ, p2Pos]);

  const handleSelectAnswer = (index: number) => {
    if (isAnswered || gameOver || !currentQ) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctIndex;
    const isP1 = currentTurn === 'p1';

    if (isCorrect) {
      if (isP1) {
        let nextPos = Math.min(TOTAL_TILES, p1Pos + 2);
        nextPos = applyTileEffects(nextPos, true);
        setP1Pos(nextPos);
        logMessage(`✨ Bạn trả lời CHÍNH XÁC! Tiến lên ô #${nextPos}`);

        if (nextPos >= TOTAL_TILES) {
          triggerGameOver('p1');
          return;
        }
      } else {
        let nextPos = Math.min(TOTAL_TILES, p2Pos + 2);
        nextPos = applyTileEffects(nextPos, false);
        setP2Pos(nextPos);
        logMessage(`✨ Người chơi 2 trả lời CHÍNH XÁC! Tiến lên ô #${nextPos}`);

        if (nextPos >= TOTAL_TILES) {
          triggerGameOver('p2');
          return;
        }
      }
    } else {
      if (isP1) {
        const nextPos = Math.max(0, p1Pos - 1);
        setP1Pos(nextPos);
        logMessage('❌ Bạn trả lời SAI! Bị lùi -1 ô!');
      } else {
        const nextPos = Math.max(0, p2Pos - 1);
        setP2Pos(nextPos);
        logMessage('❌ Người chơi 2 trả lời SAI! Bị lùi -1 ô!');
      }
    }

    setTimeout(() => {
      setQIndex(prev => (prev + 1) % questions.length);
      setSelectedOption(null);
      setIsAnswered(false);
      setCurrentTurn(isP1 ? 'p2' : 'p1');
    }, 1500);
  };

  const triggerGameOver = (winPlayer: 'p1' | 'p2') => {
    setGameOver(true);
    setWinner(winPlayer);
    onFinishGame(winPlayer === 'p1' ? 100 : 30, winPlayer === 'p1');
  };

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
          🏃 Đua Đến Đích (25 Ô)
        </span>
      </div>

      {/* Race Track Visualization */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-amber-100 space-y-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          🏎️ Đường Đua Cuộc Thi
        </h3>

        {/* Track Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {Array.from({ length: TOTAL_TILES + 1 }).map((_, tileIdx) => {
            const hasP1 = p1Pos === tileIdx;
            const hasP2 = p2Pos === tileIdx;
            const isBoost = tileIdx === 5 || tileIdx === 15;
            const isTrap = tileIdx === 10 || tileIdx === 20;
            const isFinish = tileIdx === TOTAL_TILES;

            return (
              <div
                key={tileIdx}
                className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center p-1 border font-bold text-xs transition-all ${
                  isFinish
                    ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-md ring-2 ring-amber-300'
                    : isBoost
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                    : isTrap
                    ? 'bg-rose-100 border-rose-300 text-rose-800'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <span>{tileIdx === 0 ? 'START' : isFinish ? '🏆 ĐÍCH' : tileIdx}</span>
                {isBoost && <span className="text-[10px]">🚀+3</span>}
                {isTrap && <span className="text-[10px]">🕳️-2</span>}

                {/* Player Avatars */}
                <div className="absolute inset-0 flex items-center justify-center gap-1 pointer-events-none">
                  {hasP1 && <span className="text-xl animate-bounce">🔵</span>}
                  {hasP2 && <span className="text-xl animate-bounce">🔴</span>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 pt-2 border-t">
          <span>🔵 Bạn (Ô #{p1Pos})</span>
          <span>🔴 {gameMode === 'vs_ai' ? 'AI Bot' : 'Người chơi 2'} (Ô #{p2Pos})</span>
          <span className="text-emerald-700">🚀 Ô Tăng Tốc (+3)</span>
          <span className="text-rose-700">🕳️ Ô Bẫy Hố (-2)</span>
        </div>
      </div>

      {/* Race Logs */}
      <div className="bg-slate-900 text-slate-200 p-4 rounded-2xl text-xs space-y-1 font-mono border border-slate-800 shadow-inner">
        {raceLog.map((log, index) => (
          <div key={index} className={index === 0 ? 'text-amber-300 font-semibold' : 'opacity-70'}>
            {log}
          </div>
        ))}
      </div>

      {/* Question Card */}
      {!gameOver && currentQ ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-100 space-y-6">
          <div className="flex justify-between items-center border-b pb-4">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full">
              📌 {currentQ.topicTitle}
            </span>
            <span className="text-sm font-bold text-slate-600">
              Lượt thi: <strong className={currentTurn === 'p1' ? 'text-blue-600' : 'text-rose-600'}>
                {currentTurn === 'p1' ? 'Bạn (Player 1)' : (gameMode === 'vs_ai' ? 'AI Bot' : 'Người chơi 2')}
              </strong>
            </span>
          </div>

          <div className="text-lg sm:text-xl font-extrabold text-slate-800">
            {currentQ.question}
          </div>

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
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-sm text-amber-900 font-medium">
              💡 <strong>Giải thích:</strong> {currentQ.explanation}
            </div>
          )}
        </div>
      ) : (
        /* Game Over Screen */
        <div className="bg-white rounded-3xl p-8 text-center shadow-2xl border-4 border-amber-300 space-y-6">
          <div className="text-6xl animate-bounce">
            {winner === 'p1' ? '🏆' : '🥈'}
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800">
            {winner === 'p1' ? 'BẠN ĐÃ CÁN ĐÍCH ĐẦU TIÊN!' : 'ĐỐI THỦ ĐÃ VỀ ĐÍCH TRƯỚC!'}
          </h2>
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 px-6 py-3 rounded-full font-bold text-lg">
            ⚡ Thưởng: {winner === 'p1' ? '+100 XP' : '+30 XP'}
          </div>
          <div className="flex justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setP1Pos(0);
                setP2Pos(0);
                setGameOver(false);
                setWinner(null);
                setCurrentTurn('p1');
                setQIndex(0);
              }}
              className="px-6 py-3 rounded-2xl font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-200 transition-transform hover:scale-105"
            >
              🔄 Đua Trận Mới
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
