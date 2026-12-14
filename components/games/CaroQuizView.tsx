import React, { useState, useEffect } from 'react';
import { GameQuestion, GameMode } from '../../types';
import { getGameQuestions } from '../../services/gameService';

interface CaroQuizViewProps {
  topicId: string;
  gameMode: GameMode;
  onFinishGame: (xpEarned: number, isWin: boolean) => void;
  onBackToHub: () => void;
}

type BoardCell = 'X' | 'O' | null;

export const CaroQuizView: React.FC<CaroQuizViewProps> = ({
  topicId,
  gameMode,
  onFinishGame,
  onBackToHub
}) => {
  const GRID_SIZE = 5;
  const WIN_LINE_LENGTH = 4; // 4 in a row to win on 5x5 grid

  const [board, setBoard] = useState<BoardCell[]>(Array(GRID_SIZE * GRID_SIZE).fill(null));
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [currentTurn, setCurrentTurn] = useState<'p1' | 'p2'>('p1');
  const [activeCellIndex, setActiveCellIndex] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<'p1' | 'p2' | 'draw' | null>(null);
  const [qPointer, setQPointer] = useState(0);

  useEffect(() => {
    const qList = getGameQuestions(topicId, 30);
    setQuestions(qList);
  }, [topicId]);

  const currentQ = questions[qPointer] || null;

  // Check 4-in-a-row winner
  const checkWinner = (grid: BoardCell[]): 'X' | 'O' | 'draw' | null => {
    // Rows
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c <= GRID_SIZE - WIN_LINE_LENGTH; c++) {
        const idx = r * GRID_SIZE + c;
        const val = grid[idx];
        if (val && grid[idx + 1] === val && grid[idx + 2] === val && grid[idx + 3] === val) {
          return val;
        }
      }
    }
    // Cols
    for (let c = 0; c < GRID_SIZE; c++) {
      for (let r = 0; r <= GRID_SIZE - WIN_LINE_LENGTH; r++) {
        const idx = r * GRID_SIZE + c;
        const val = grid[idx];
        if (val && grid[idx + GRID_SIZE] === val && grid[idx + 2 * GRID_SIZE] === val && grid[idx + 3 * GRID_SIZE] === val) {
          return val;
        }
      }
    }
    // Diagonals (down-right)
    for (let r = 0; r <= GRID_SIZE - WIN_LINE_LENGTH; r++) {
      for (let c = 0; c <= GRID_SIZE - WIN_LINE_LENGTH; c++) {
        const idx = r * GRID_SIZE + c;
        const val = grid[idx];
        if (val && grid[idx + GRID_SIZE + 1] === val && grid[idx + 2 * GRID_SIZE + 2] === val && grid[idx + 3 * GRID_SIZE + 3] === val) {
          return val;
        }
      }
    }
    // Diagonals (down-left)
    for (let r = 0; r <= GRID_SIZE - WIN_LINE_LENGTH; r++) {
      for (let c = WIN_LINE_LENGTH - 1; c < GRID_SIZE; c++) {
        const idx = r * GRID_SIZE + c;
        const val = grid[idx];
        if (val && grid[idx + GRID_SIZE - 1] === val && grid[idx + 2 * GRID_SIZE - 2] === val && grid[idx + 3 * GRID_SIZE - 3] === val) {
          return val;
        }
      }
    }

    if (grid.every(cell => cell !== null)) {
      return 'draw';
    }

    return null;
  };

  // AI Logic for picking cell & answering
  useEffect(() => {
    if (gameOver || currentTurn !== 'p2' || gameMode !== 'vs_ai') return;

    // Pick empty cell
    const emptyIndices = board.map((cell, idx) => cell === null ? idx : -1).filter(idx => idx !== -1);
    if (emptyIndices.length === 0) return;

    const chosenCell = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];

    const timer = setTimeout(() => {
      setActiveCellIndex(chosenCell);
      const isAiCorrect = Math.random() < 0.70;

      setTimeout(() => {
        if (isAiCorrect) {
          const newBoard = [...board];
          newBoard[chosenCell] = 'O';
          setBoard(newBoard);

          const winVal = checkWinner(newBoard);
          if (winVal) {
            handleGameOver(winVal);
            return;
          }
        }
        setActiveCellIndex(null);
        setQPointer(prev => (prev + 1) % questions.length);
        setCurrentTurn('p1');
      }, 1500);
    }, 1000);

    return () => clearTimeout(timer);
  }, [currentTurn, board, gameOver, gameMode, questions.length]);

  const handleCellClick = (index: number) => {
    if (board[index] !== null || gameOver || currentTurn !== 'p1') return;
    setActiveCellIndex(index);
    setSelectedOption(null);
    setIsAnswered(false);
  };

  const handleAnswerSubmit = (optionIdx: number) => {
    if (isAnswered || activeCellIndex === null || !currentQ) return;
    setSelectedOption(optionIdx);
    setIsAnswered(true);

    const isCorrect = optionIdx === currentQ.correctIndex;
    const mark: BoardCell = currentTurn === 'p1' ? 'X' : 'O';

    setTimeout(() => {
      const newBoard = [...board];
      if (isCorrect) {
        newBoard[activeCellIndex] = mark;
        setBoard(newBoard);
      }

      const winVal = checkWinner(newBoard);
      if (winVal) {
        handleGameOver(winVal);
      } else {
        setActiveCellIndex(null);
        setSelectedOption(null);
        setIsAnswered(false);
        setQPointer(prev => (prev + 1) % questions.length);
        setCurrentTurn(currentTurn === 'p1' ? 'p2' : 'p1');
      }
    }, 1400);
  };

  const handleGameOver = (winVal: 'X' | 'O' | 'draw') => {
    setGameOver(true);
    if (winVal === 'X') {
      setWinner('p1');
      onFinishGame(100, true);
    } else if (winVal === 'O') {
      setWinner('p2');
      onFinishGame(35, false);
    } else {
      setWinner('draw');
      onFinishGame(50, false);
    }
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
          🎲 Caro Quiz (4 ô liên tiếp)
        </span>
      </div>

      {/* Players Info */}
      <div className="flex justify-around items-center bg-white rounded-2xl p-4 border border-amber-100 shadow-sm">
        <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
          currentTurn === 'p1' ? 'bg-blue-100 border-2 border-blue-400 text-blue-900 font-bold shadow-md' : 'text-slate-600'
        }`}>
          <span className="text-2xl font-black text-blue-600">❌</span>
          <div>
            <p className="text-xs uppercase font-bold text-slate-500">Người chơi 1</p>
            <p className="text-sm">Bạn (Ký hiệu X)</p>
          </div>
        </div>

        <div className="text-2xl font-bold text-slate-300">VS</div>

        <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
          currentTurn === 'p2' ? 'bg-rose-100 border-2 border-rose-400 text-rose-900 font-bold shadow-md' : 'text-slate-600'
        }`}>
          <span className="text-2xl font-black text-rose-600">⭕</span>
          <div>
            <p className="text-xs uppercase font-bold text-slate-500">Đối thủ</p>
            <p className="text-sm">{gameMode === 'vs_ai' ? 'AI Máy' : 'Người chơi 2'} (Ký hiệu O)</p>
          </div>
        </div>
      </div>

      {/* Caro Board 5x5 */}
      <div className="max-w-md mx-auto aspect-square bg-slate-100 p-3 rounded-3xl border-4 border-amber-200 grid grid-cols-5 gap-2 shadow-xl">
        {board.map((cell, idx) => (
          <button
            key={idx}
            disabled={cell !== null || gameOver || currentTurn !== 'p1'}
            onClick={() => handleCellClick(idx)}
            className={`rounded-2xl font-black text-2xl sm:text-3xl flex items-center justify-center transition-all ${
              cell === 'X'
                ? 'bg-blue-500 text-white shadow-md'
                : cell === 'O'
                ? 'bg-rose-500 text-white shadow-md'
                : activeCellIndex === idx
                ? 'bg-amber-300 border-2 border-amber-500 animate-pulse'
                : 'bg-white hover:bg-amber-100 text-slate-400 border border-slate-200'
            }`}
          >
            {cell === 'X' ? '❌' : cell === 'O' ? '⭕' : ''}
          </button>
        ))}
      </div>

      {/* Question Modal Dialog */}
      {activeCellIndex !== null && currentQ && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl border-2 border-amber-300 animate-scaleUp">
            <div className="flex justify-between items-center border-b pb-3">
              <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
                Trả lời đúng để đặt ô {currentTurn === 'p1' ? '❌' : '⭕'}
              </span>
              <span className="text-xs font-semibold text-slate-500">Ô số #{activeCellIndex + 1}</span>
            </div>

            <div className="text-lg font-bold text-slate-800">
              {currentQ.question}
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                let btnStyle = "w-full p-3.5 text-left font-semibold rounded-2xl border-2 transition-all bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-400";
                
                if (selectedOption === idx) {
                  if (idx === currentQ.correctIndex) {
                    btnStyle = "w-full p-3.5 text-left font-bold rounded-2xl border-2 bg-emerald-500 text-white border-emerald-600";
                  } else {
                    btnStyle = "w-full p-3.5 text-left font-bold rounded-2xl border-2 bg-rose-500 text-white border-rose-600";
                  }
                } else if (isAnswered && idx === currentQ.correctIndex) {
                  btnStyle = "w-full p-3.5 text-left font-bold rounded-2xl border-2 bg-emerald-500 text-white border-emerald-600";
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered || (currentTurn === 'p2' && gameMode === 'vs_ai')}
                    onClick={() => handleAnswerSubmit(idx)}
                    className={btnStyle}
                  >
                    <strong className="mr-2">{['A', 'B', 'C', 'D'][idx]}.</strong> {opt}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="p-3 bg-amber-50 text-xs text-amber-900 rounded-xl font-medium">
                💡 {currentQ.explanation}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameOver && (
        <div className="bg-white rounded-3xl p-8 text-center shadow-2xl border-4 border-amber-300 space-y-6">
          <div className="text-6xl animate-bounce">
            {winner === 'p1' ? '🏆' : winner === 'p2' ? '❌' : '🤝'}
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800">
            {winner === 'p1' ? 'BẠN ĐÃ CHIẾN THẮNG BÀN CARO!' : winner === 'p2' ? 'ĐỐI THỦ ĐÃ THẮNG!' : 'HÒA CỜ!'}
          </h2>
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 px-6 py-3 rounded-full font-bold text-lg">
            ⚡ Thưởng: {winner === 'p1' ? '+100 XP' : '+35 XP'}
          </div>
          <div className="flex justify-center gap-4 pt-4">
            <button
              onClick={() => {
                setBoard(Array(GRID_SIZE * GRID_SIZE).fill(null));
                setGameOver(false);
                setWinner(null);
                setCurrentTurn('p1');
              }}
              className="px-6 py-3 rounded-2xl font-bold bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-200 transition-transform hover:scale-105"
            >
              🔄 Đấu Trận Mới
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
