import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import SettingsModal from './SettingsModal';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { profile, signOut } = useAuth();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #fff0e6 0%, #fce4ec 50%, #f3e5f5 100%)' }}>
      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: 'linear-gradient(135deg, #ff9a56, #ff6b6b)', borderColor: 'rgba(255,255,255,0.3)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/25 backdrop-blur-sm rounded-xl flex items-center justify-center text-white shadow-md text-xl">
                🌞
              </div>
              <div>
                <h1 className="text-lg font-bold text-white leading-tight">English Tutor</h1>
                <p className="text-xs text-white/70">Grade 9 — Global Success 🌴</p>
              </div>
            </div>

            {/* User Info */}
            {profile && (
              <div className="flex items-center gap-3">
                {profile.role !== 'teacher' && (
                  <button
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex flex-col items-end mr-2 px-3 py-1 rounded-lg hover:bg-white/15 transition-colors"
                  >
                    <span className="text-sm font-bold text-white">⚙️ Cài đặt</span>
                  </button>
                )}
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-white">{profile.fullName}</p>
                  <p className="text-xs text-white/70">
                    {profile.role === 'teacher' ? '👩‍🏫 Giáo viên' : `👨‍🎓 ${profile.className}`}
                  </p>
                </div>
                <div className="w-9 h-9 bg-white/25 backdrop-blur-sm rounded-full flex items-center justify-center text-white text-sm font-bold border-2 border-white/40">
                  {profile.fullName.charAt(0)}
                </div>
                <button
                  onClick={signOut}
                  className="text-white/70 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/15"
                  title="Đăng xuất"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-6 mt-8" style={{ background: 'linear-gradient(135deg, rgba(255,154,86,0.1), rgba(255,107,107,0.08))' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm" style={{ color: '#c9a07a' }}>
            English Tutor Grade 9 — Chương trình Global Success © 2025
          </p>
          <p className="text-xs mt-1 italic" style={{ color: '#e67e22' }}>
            Created by Mrs Nhan - Chu Van An - Dak Ha
          </p>
        </div>
      </footer>

      {profile && profile.role !== 'teacher' && (
        <SettingsModal 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)} 
        />
      )}
    </div>
  );
};

export default Layout;
