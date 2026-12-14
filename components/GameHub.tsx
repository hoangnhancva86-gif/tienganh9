import React, { useState } from 'react';
import { GameId, GameMode, TOPICS } from '../types';
import { CastleConquestView } from './games/CastleConquestView';
import { CaroQuizView } from './games/CaroQuizView';
import { RaceToFinishView } from './games/RaceToFinishView';
import { saveGameStats } from '../services/progressService';
import { useAuth } from '../contexts/AuthContext';

export const GameHub: React.FC = () => {
  const { profile } = useAuth();
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>('vs_ai');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [recentXp, setRecentXp] = useState<number | null>(null);

  const handleFinishGame = async (xpEarned: number, isWin: boolean) => {
    if (profile?.uid) {
      try {
        await saveGameStats(profile.uid, xpEarned, isWin);
        setRecentXp(xpEarned);
      } catch (err) {
        console.error('Lỗi lưu điểm game:', err);
      }
    }
  };

  const handleBackToHub = () => {
    setSelectedGame(null);
  };

  if (selectedGame === 'castle') {
    return (
      <CastleConquestView
        topicId={selectedTopicId}
        gameMode={gameMode}
        onFinishGame={handleFinishGame}
        onBackToHub={handleBackToHub}
      />
    );
  }

  if (selectedGame === 'caro') {
    return (
      <CaroQuizView
        topicId={selectedTopicId}
        gameMode={gameMode}
        onFinishGame={handleFinishGame}
        onBackToHub={handleBackToHub}
      />
    );
  }

  if (selectedGame === 'race') {
    return (
      <RaceToFinishView
        topicId={selectedTopicId}
        gameMode={gameMode}
        onFinishGame={handleFinishGame}
        onBackToHub={handleBackToHub}
      />
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Banner Header */}
      <div className="p-6 sm:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 50%, #ff416c 100%)' }}>
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest text-amber-100 border border-white/30">
            🎮 Game Arena Tiếng Anh Lớp 9
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            ĐẤU GAME NGỮ PHÁP ĐỐI KHÁNG
          </h1>
          <p className="text-white/90 text-sm sm:text-base font-medium max-w-2xl">
            Vừa chơi vừa học! Thử thách bản thân với các tựa game đối kháng kịch tính, vượt qua chướng ngại vật và tích lũy XP thăng hạng.
          </p>
        </div>

        {recentXp && (
          <div className="mt-4 inline-flex items-center gap-2 bg-amber-400 text-amber-950 font-bold px-4 py-2 rounded-2xl shadow-lg animate-bounce">
            🎉 Bạn vừa nhận được +{recentXp} XP từ trận đấu trước!
          </div>
        )}
      </div>

      {/* Control Filters (Topic & Mode) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-3xl border border-amber-100 shadow-sm">
        {/* Topic Selector */}
        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-700">
            📚 Chọn Chủ đề Ngữ pháp:
          </label>
          <select
            value={selectedTopicId}
            onChange={(e) => setSelectedTopicId(e.target.value)}
            className="w-full p-3.5 rounded-2xl border-2 border-amber-200 bg-amber-50/50 text-slate-800 font-semibold focus:outline-none focus:border-amber-500 transition-colors"
          >
            <option value="all">🌟 Tất cả bài học (Tổng hợp Tiếng Anh 9)</option>
            {TOPICS.map(topic => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </div>

        {/* Mode Selector */}
        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-700">
            ⚔️ Chế độ thi đấu:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setGameMode('vs_ai')}
              className={`p-3.5 rounded-2xl border-2 font-bold flex items-center justify-center gap-2 transition-all ${
                gameMode === 'vs_ai'
                  ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-[1.02]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
              }`}
            >
              <span>🤖</span> Đấu với AI Bot
            </button>
            <button
              onClick={() => setGameMode('local_2p')}
              className={`p-3.5 rounded-2xl border-2 font-bold flex items-center justify-center gap-2 transition-all ${
                gameMode === 'local_2p'
                  ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-[1.02]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
              }`}
            >
              <span>👥</span> Đấu 2 Người (Local)
            </button>
          </div>
        </div>
      </div>

      {/* Game Cards List */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
          🏆 Danh Sách Game Nổi Bật (Phase 1 MVP)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Game 1: Castle Conquest */}
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-100 shadow-lg hover:border-amber-400 transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-14 h-14 bg-gradient-to-br from-rose-400 to-red-500 text-white rounded-2xl flex items-center justify-center text-3xl shadow-md group-hover:scale-110 transition-transform">
                🏰
              </div>
              <h3 className="text-lg font-bold text-slate-800">Castle Conquest</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Đấu HP Chiếm Lâu Đài! Trả lời đúng để tung chiêu sát thương, tích điểm kích hoạt KHIÊN và THUỐC HỒI MÁU.
              </p>
            </div>
            <button
              onClick={() => setSelectedGame('castle')}
              className="w-full py-3 rounded-2xl font-bold bg-gradient-to-r from-rose-500 to-red-600 text-white hover:from-rose-600 hover:to-red-700 shadow-md transition-transform hover:scale-105"
            >
              🚀 Chơi Chiếm Lâu Đài
            </button>
          </div>

          {/* Game 2: Caro Quiz */}
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-100 shadow-lg hover:border-amber-400 transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 text-white rounded-2xl flex items-center justify-center text-3xl shadow-md group-hover:scale-110 transition-transform">
                🎲
              </div>
              <h3 className="text-lg font-bold text-slate-800">Caro Quiz (5x5)</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Đánh Caro thông minh 5x5. Chọn ô và trả lời đúng câu hỏi ngữ pháp để chiếm lấy X/O, tạo chuỗi 4 ô liên tiếp!
              </p>
            </div>
            <button
              onClick={() => setSelectedGame('caro')}
              className="w-full py-3 rounded-2xl font-bold bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-md transition-transform hover:scale-105"
            >
              🎲 Chơi Caro Ngữ Pháp
            </button>
          </div>

          {/* Game 3: Race to Finish */}
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-100 shadow-lg hover:border-amber-400 transition-all flex flex-col justify-between space-y-4 group">
            <div className="space-y-3">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-2xl flex items-center justify-center text-3xl shadow-md group-hover:scale-110 transition-transform">
                🏃
              </div>
              <h3 className="text-lg font-bold text-slate-800">Race to Finish</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Cuộc đua 25 ô về đích! Vừa trả lời câu hỏi vừa tranh thủ các ô Tăng Tốc 🚀 và né tránh ô Bẫy Hố 🕳️.
              </p>
            </div>
            <button
              onClick={() => setSelectedGame('race')}
              className="w-full py-3 rounded-2xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 shadow-md transition-transform hover:scale-105"
            >
              🏎️ Chơi Đua Về Đích
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
