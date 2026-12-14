import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { database } from '../services/firebase';
import { ref, get } from 'firebase/database';

type TabType = 'student-login' | 'student-register' | 'teacher-login' | 'teacher-register';

const LoginPage: React.FC = () => {
  const { signIn, signUp, signInTeacher, signUpTeacher, resetTeacherPassword, error, setError, clearError, teacherExists } = useAuth();
  
  const [activeTab, setActiveTab] = useState<TabType>('student-login');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Student fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [school, setSchool] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [ward, setWard] = useState('');
  const [teachers, setTeachers] = useState<{ uid: string; fullName: string; email: string }[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState('');

  // Teacher fields
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [teacherActivationCode, setTeacherActivationCode] = useState('');
  
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Password visibility toggle
  const [showPassword, setShowPassword] = useState(false);
  const [showTeacherPassword, setShowTeacherPassword] = useState(false);

  // Shake animation for errors
  const [shakeError, setShakeError] = useState(false);
  const prevError = useRef<string | null>(null);

  useEffect(() => {
    if (error && error !== prevError.current) {
      setShakeError(true);
      const timer = setTimeout(() => setShakeError(false), 500);
      prevError.current = error;
      return () => clearTimeout(timer);
    }
    if (!error) prevError.current = null;
  }, [error]);

  // Tải danh sách giáo viên khi học sinh mở form đăng ký
  useEffect(() => {
    if (activeTab === 'student-register') {
      const fetchTeachers = async () => {
        try {
          const snap = await get(ref(database, 'publicTeachers'));
          if (snap.exists()) {
            const list = Object.entries(snap.val()).map(([uid, val]: [string, any]) => ({
              uid,
              fullName: val.fullName,
              email: val.email
            }));
            setTeachers(list);
            
            // Tự động chọn giáo viên đầu tiên nếu có
            if (list.length > 0) {
              setSelectedTeacher(list[0].uid);
            }
          } else {
            setTeachers([]);
            setSelectedTeacher('');
            setError('Chưa có giáo viên nào trong hệ thống. Vui lòng liên hệ giáo viên của bạn.');
          }
        } catch (err) {
          console.warn('[LoginPage] Lỗi tải danh sách giáo viên:', err);
          setTeachers([]);
          setSelectedTeacher('');
          setError('Không tải được danh sách giáo viên. Vui lòng kiểm tra mạng và thử lại.');
        }
      };
      fetchTeachers();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const resetFields = () => {
    setUsername(''); setPassword(''); setFullName(''); setClassName(''); setSchool(''); setWard('');
    setTeacherEmail(''); setTeacherPassword(''); setTeacherName(''); setTeacherActivationCode('');
    setSelectedTeacher('');
    setShowResetConfirm(false); setResetSuccess(false);
    setShowPassword(false); setShowTeacherPassword(false);
    clearError();
  };

  const switchTab = (tab: TabType) => {
    setActiveTab(tab);
    resetFields();
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setIsSubmitting(true);
    try {
      await signIn(username.trim(), password);
    } catch { /* error handled in context */ }
    setIsSubmitting(false);
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password || !fullName.trim() || !className.trim() || !school.trim() || !ward.trim() || !selectedTeacher) {
      setError('Vui lòng điền đầy đủ thông tin và chọn Giáo viên hướng dẫn.');
      return;
    }
    // Validate username format: chỉ cho phép chữ thường, số, dấu chấm, gạch dưới
    const usernameRegex = /^[a-z0-9._]+$/;
    if (!usernameRegex.test(username.trim())) {
      clearError();
      setUsernameError('Tên đăng nhập chỉ được dùng chữ thường (a-z), số, dấu chấm, gạch dưới. Không dấu, không khoảng trắng.');
      return;
    }
    setUsernameError('');
    setIsSubmitting(true);
    try {
      await signUp(username.trim(), password, fullName.trim(), className.trim(), school.trim(), ward.trim(), selectedTeacher);
    } catch { /* error handled in context */ }
    setIsSubmitting(false);
  };

  const handleTeacherLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherEmail.trim() || !teacherPassword) return;
    setIsSubmitting(true);
    try {
      await signInTeacher(teacherEmail.trim(), teacherPassword);
    } catch { /* error handled in context */ }
    setIsSubmitting(false);
  };

  const handleTeacherRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherEmail.trim() || !teacherPassword || !teacherName.trim() || !teacherActivationCode.trim()) return;
    setIsSubmitting(true);
    try {
      await signUpTeacher(teacherEmail.trim(), teacherPassword, teacherName.trim(), teacherActivationCode.trim());
    } catch { /* error handled in context */ }
    setIsSubmitting(false);
  };

  const handleResetPassword = async () => {
    if (!teacherEmail.trim()) {
      clearError();
      return;
    }
    setIsSubmitting(true);
    try {
      await resetTeacherPassword(teacherEmail.trim());
      setResetSuccess(true);
      setShowResetConfirm(false);
    } catch { /* error handled in context */ }
    setIsSubmitting(false);
  };

  return (
    <div className="login-page">
      {/* Floating doodles */}
      <div className="doodle doodle-1">✈️</div>
      <div className="doodle doodle-2">💡</div>
      <div className="doodle doodle-3">⭐</div>
      <div className="doodle doodle-4">📚</div>
      <div className="doodle doodle-5">🌿</div>
      <div className="doodle doodle-6">🎯</div>
      <div className="doodle doodle-7">✏️</div>
      <div className="doodle doodle-8">🌺</div>

      <div className="login-container">
        {/* Header */}
        <div className="login-header">
          <div className="login-icon">
            🌞
          </div>
          <h1>English Tutor</h1>
          <p>Gia sư Tiếng Anh lớp 9 — Global Success 🌴</p>
        </div>

        {/* Tabs lớn */}
        <div className="login-tabs">
          <button
            className={`tab-btn ${activeTab.startsWith('student') ? 'active student' : ''}`}
            onClick={() => switchTab('student-login')}
          >
            👨‍🎓 Học sinh
          </button>
          <button
            className={`tab-btn ${activeTab.startsWith('teacher') ? 'active teacher' : ''}`}
            onClick={() => switchTab('teacher-login')}
          >
            👩‍🏫 Giáo viên
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className={`login-error ${shakeError ? 'shake' : ''}`}>
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Học sinh sub-tabs */}
        {activeTab.startsWith('student') && (
          <div className="sub-tabs">
            <button 
              className={`sub-tab-btn ${activeTab === 'student-login' ? 'active' : ''}`}
              onClick={() => switchTab('student-login')}
            >
              Đăng nhập
            </button>
            <button 
              className={`sub-tab-btn ${activeTab === 'student-register' ? 'active' : ''}`}
              onClick={() => switchTab('student-register')}
            >
              Đăng ký tài khoản mới
            </button>
          </div>
        )}

        {/* Giáo viên sub-tabs */}
        {activeTab.startsWith('teacher') && !showResetConfirm && !resetSuccess && (
          <div className="sub-tabs">
            <button 
              className={`sub-tab-btn ${activeTab === 'teacher-login' ? 'active' : ''}`}
              onClick={() => switchTab('teacher-login')}
            >
              Đăng nhập
            </button>
            <button 
              className={`sub-tab-btn ${activeTab === 'teacher-register' ? 'active' : ''}`}
              onClick={() => switchTab('teacher-register')}
            >
              Đăng ký Giáo viên mới
            </button>
          </div>
        )}

        {/* Student Login */}
        {activeTab === 'student-login' && (
          <form onSubmit={handleStudentLogin} className="login-form">
            <div className="form-group">
              <label>Tên đăng nhập</label>
              <input
                type="text"
                placeholder="Ví dụ: nguyenvana"
                value={username}
                onChange={e => { setUsername(e.target.value); clearError(); }}
                autoComplete="username"
                autoFocus
                required
              />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Nhập mật khẩu"
                  value={password}
                  onChange={e => { setPassword(e.target.value); clearError(); }}
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" className="submit-btn student" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="spinner"></span>
              ) : 'Đăng nhập'}
            </button>
          </form>
        )}

        {/* Student Register */}
        {activeTab === 'student-register' && (
          <form onSubmit={handleStudentRegister} className="login-form">
            <div className="form-group">
              <label>Họ và tên</label>
              <input
                type="text"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={fullName}
                onChange={e => { setFullName(e.target.value); clearError(); }}
                autoComplete="name"
                autoFocus
                required
              />
            </div>
            <div className="form-group">
              <label>Lớp</label>
              <input
                type="text"
                placeholder="Ví dụ: 9A1"
                value={className}
                onChange={e => { setClassName(e.target.value); clearError(); }}
                autoComplete="off"
                required
              />
            </div>
            <div className="form-group">
              <label>Trường</label>
              <input
                type="text"
                placeholder="Ví dụ: THCS Nguyễn Du"
                value={school}
                onChange={e => { setSchool(e.target.value); clearError(); }}
                autoComplete="organization"
                required
              />
            </div>
            <div className="form-group">
              <label>Xã / Phường</label>
              <input
                type="text"
                placeholder="Ví dụ: Phường Tân Định, Quận 1"
                value={ward}
                onChange={e => { setWard(e.target.value); clearError(); }}
                autoComplete="address-level3"
                required
              />
            </div>
            <div className="form-group">
              <label>Giáo viên hướng dẫn</label>
              <select
                value={selectedTeacher}
                onChange={e => setSelectedTeacher(e.target.value)}
                required
                className="teacher-select"
                style={{
                  padding: '0.8rem 1rem',
                  border: '2px solid #f0d9c0',
                  borderRadius: '1rem',
                  fontSize: '1rem',
                  outline: 'none',
                  background: '#fffcf8',
                  color: '#4a3b32',
                  cursor: 'pointer',
                  width: '100%',
                  fontFamily: 'inherit'
                }}
              >
                {teachers.map(t => (
                  <option key={t.uid} value={t.uid}>
                    👩‍🏫 {t.fullName} ({t.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Tên đăng nhập</label>
              <input
                type="text"
                placeholder="Tự đặt, ví dụ: nguyenvana"
                value={username}
                onChange={e => { setUsername(e.target.value.toLowerCase().replace(/\s/g, '')); clearError(); setUsernameError(''); }}
                autoComplete="username"
                required
              />
              <small>Dùng chữ viết thường, không dấu, không khoảng trắng</small>
              {usernameError && <small style={{ color: '#e74c3c', fontWeight: 600 }}>{usernameError}</small>}
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Ít nhất 6 ký tự"
                  value={password}
                  onChange={e => { setPassword(e.target.value); clearError(); }}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" className="submit-btn student" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="spinner"></span>
              ) : 'Đăng ký'}
            </button>
          </form>
        )}

        {/* Teacher Login */}
        {activeTab === 'teacher-login' && (
          <form onSubmit={handleTeacherLogin} className="login-form">
            {resetSuccess && (
              <div className="setup-notice">
                ✉️ <strong>Đã gửi email đặt lại mật khẩu!</strong> Vui lòng kiểm tra hộp thư của bạn và làm theo hướng dẫn.
              </div>
            )}
            {showResetConfirm && (
              <div className="reset-confirm">
                <p>🔑 Gửi email đặt lại mật khẩu đến <strong>{teacherEmail}</strong>?</p>
                <p className="reset-note">Bạn sẽ nhận được đường dẫn đặt lại mật khẩu trong hộp thư.</p>
                <div className="reset-actions">
                  <button
                    type="button"
                    className="reset-btn confirm"
                    onClick={handleResetPassword}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? <span className="spinner"></span> : '✉️ Gửi email'}
                  </button>
                  <button
                    type="button"
                    className="reset-btn cancel"
                    onClick={() => { setShowResetConfirm(false); clearError(); }}
                    disabled={isSubmitting}
                  >
                    ✕ Hủy
                  </button>
                </div>
              </div>
            )}
            {!showResetConfirm && (
              <>
                <div className="form-group">
                  <label>Email Giáo viên</label>
                  <input
                    type="email"
                    placeholder="Ví dụ: hoangnhancva86@gmail.com"
                    value={teacherEmail}
                    onChange={e => { setTeacherEmail(e.target.value); clearError(); }}
                    autoComplete="email"
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Mật khẩu</label>
                  <div className="password-wrapper">
                    <input
                      type={showTeacherPassword ? 'text' : 'password'}
                      placeholder="Nhập mật khẩu"
                      value={teacherPassword}
                      onChange={e => { setTeacherPassword(e.target.value); clearError(); }}
                      autoComplete="current-password"
                      required
                    />
                    <button type="button" className="password-toggle" onClick={() => setShowTeacherPassword(!showTeacherPassword)} aria-label={showTeacherPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                      {showTeacherPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
                <button type="submit" className="submit-btn teacher" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="spinner"></span>
                  ) : 'Đăng nhập'}
                </button>
                <p className="switch-text">
                  <button type="button" className="link-btn forgot" onClick={() => {
                    if (!teacherEmail.trim()) {
                      setError('Vui lòng điền Email giáo viên của bạn để lấy lại mật khẩu.');
                      return;
                    }
                    setShowResetConfirm(true);
                    clearError();
                  }}>
                    🔑 Quên mật khẩu?
                  </button>
                </p>
              </>
            )}
          </form>
        )}

        {/* Teacher Register */}
        {activeTab === 'teacher-register' && (
          <form onSubmit={handleTeacherRegister} className="login-form">
            <div className="setup-notice" style={{ background: '#e0f2fe', borderColor: '#bae6fd', color: '#0369a1' }}>
              🔑 <strong>Nâng cấp Đa giáo viên</strong> — Tạo tài khoản giáo viên riêng của bạn bằng mã kích hoạt được cấp.
            </div>
            <div className="form-group">
              <label>Họ và tên Giáo viên</label>
              <input
                type="text"
                placeholder="Ví dụ: Nguyễn Thị B"
                value={teacherName}
                onChange={e => { setTeacherName(e.target.value); clearError(); }}
                autoComplete="name"
                autoFocus
                required
              />
            </div>
            <div className="form-group">
              <label>Email Giáo viên</label>
              <input
                type="email"
                placeholder="Dùng email thật để nhận link reset mật khẩu"
                value={teacherEmail}
                onChange={e => { setTeacherEmail(e.target.value); clearError(); }}
                autoComplete="email"
                required
              />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <div className="password-wrapper">
                <input
                  type={showTeacherPassword ? 'text' : 'password'}
                  placeholder="Mật khẩu tối thiểu 6 ký tự"
                  value={teacherPassword}
                  onChange={e => { setTeacherPassword(e.target.value); clearError(); }}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
                <button type="button" className="password-toggle" onClick={() => setShowTeacherPassword(!showTeacherPassword)} aria-label={showTeacherPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                  {showTeacherPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Mã kích hoạt Giáo viên</label>
              <input
                type="text"
                placeholder="Nhập mã kích hoạt được cung cấp"
                value={teacherActivationCode}
                onChange={e => { setTeacherActivationCode(e.target.value); clearError(); }}
                autoComplete="off"
                required
              />
            </div>
            <button type="submit" className="submit-btn teacher" disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="spinner"></span>
              ) : 'Đăng ký tài khoản'}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="login-footer">
          <p>Chương trình Global Success — Bộ sách Kết nối tri thức</p>
          <p className="login-credit">Created by Mrs Nhan - Chu Van An - Dak Ha</p>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          background: linear-gradient(135deg, #ff9a56 0%, #ff6b6b 35%, #ee5a8f 65%, #c44bbe 100%);
          position: relative;
          overflow: hidden;
        }
        .login-page::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: 
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,200,100,0.2) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 80%);
          pointer-events: none;
        }

        /* Floating doodles */
        .doodle {
          position: fixed;
          font-size: 2rem;
          opacity: 0.5;
          z-index: 0;
          pointer-events: none;
          animation: doodleFloat 8s ease-in-out infinite;
        }
        .doodle-1 { top: 8%; left: 10%; animation-delay: 0s; animation-duration: 7s; font-size: 2.2rem; }
        .doodle-2 { top: 15%; right: 12%; animation-delay: 1s; animation-duration: 9s; font-size: 1.8rem; }
        .doodle-3 { top: 45%; left: 5%; animation-delay: 2s; animation-duration: 6s; font-size: 2.5rem; }
        .doodle-4 { bottom: 20%; right: 8%; animation-delay: 0.5s; animation-duration: 8s; font-size: 2rem; }
        .doodle-5 { bottom: 10%; left: 15%; animation-delay: 3s; animation-duration: 10s; font-size: 2.8rem; }
        .doodle-6 { top: 70%; right: 18%; animation-delay: 1.5s; animation-duration: 7.5s; font-size: 1.6rem; }
        .doodle-7 { top: 30%; left: 18%; animation-delay: 4s; animation-duration: 8.5s; font-size: 1.9rem; }
        .doodle-8 { bottom: 35%; left: 8%; animation-delay: 2.5s; animation-duration: 9.5s; font-size: 2.3rem; }

        @keyframes doodleFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          25% { transform: translateY(-18px) rotate(5deg); }
          50% { transform: translateY(-8px) rotate(-3deg); }
          75% { transform: translateY(-22px) rotate(3deg); }
        }

        .login-container {
          background: linear-gradient(145deg, #fffaf0, #fff5eb);
          border-radius: 2rem;
          padding: 2.5rem 2rem;
          width: 100%;
          max-width: 420px;
          box-shadow: 
            0 20px 50px rgba(200,80,60,0.25),
            0 0 0 1px rgba(255,255,255,0.6) inset;
          position: relative;
          z-index: 1;
          border: 2px solid rgba(255,255,255,0.5);
        }
        .login-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }
        .login-icon {
          width: 76px;
          height: 76px;
          background: linear-gradient(135deg, #ff9a56, #ff6b6b);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1rem;
          font-size: 2.2rem;
          box-shadow: 0 8px 24px rgba(255,107,107,0.35);
          border: 3px solid rgba(255,255,255,0.7);
          animation: iconPulse 3s ease-in-out infinite;
        }
        @keyframes iconPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .login-header h1 {
          font-size: 1.85rem;
          font-weight: 700;
          color: #c0392b;
          margin: 0;
          text-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .login-header p {
          color: #e67e22;
          font-size: 0.9rem;
          margin-top: 0.35rem;
          font-weight: 500;
        }
        .login-tabs {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
          background: rgba(255,154,86,0.12);
          border-radius: 1rem;
          padding: 0.3rem;
          border: 1px solid rgba(255,154,86,0.2);
        }
        .tab-btn {
          flex: 1;
          padding: 0.75rem;
          border: none;
          border-radius: 0.75rem;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.25s;
          background: transparent;
          color: #b07040;
          font-family: inherit;
        }
        .tab-btn:hover {
          background: rgba(255,154,86,0.15);
        }
        .tab-btn.active.student {
          background: linear-gradient(135deg, #ff9a56, #ff6b6b);
          color: white;
          box-shadow: 0 4px 14px rgba(255,107,107,0.35);
        }
        .tab-btn.active.teacher {
          background: linear-gradient(135deg, #2ecc71, #27ae60);
          color: white;
          box-shadow: 0 4px 14px rgba(46,204,113,0.35);
        }
        
        .sub-tabs {
          display: flex;
          justify-content: center;
          gap: 1.25rem;
          margin-bottom: 1.5rem;
          border-bottom: 2px solid #f0d9c0;
          padding-bottom: 0.5rem;
        }
        .sub-tab-btn {
          background: none;
          border: none;
          font-size: 0.85rem;
          font-weight: 600;
          color: #b07040;
          cursor: pointer;
          padding: 0.25rem 0;
          position: relative;
          font-family: inherit;
          transition: color 0.2s;
        }
        .sub-tab-btn.active {
          color: #e67e22;
        }
        .sub-tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -0.6rem;
          left: 0;
          right: 0;
          height: 3px;
          background: #e67e22;
          border-radius: 2px;
        }
        .sub-tab-btn:hover:not(.active) {
          color: #d84b16;
        }

        .login-error {
          background: #fff0f0;
          border: 1px solid #ffb3b3;
          color: #c0392b;
          padding: 0.75rem 1rem;
          border-radius: 1rem;
          margin-bottom: 1rem;
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          animation: fadeIn 0.3s ease;
        }
        .login-error.shake {
          animation: shake 0.5s ease;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 50%, 90% { transform: translateX(-4px); }
          30%, 70% { transform: translateX(4px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .password-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .password-wrapper input {
          width: 100%;
          padding-right: 3rem;
        }
        .password-toggle {
          position: absolute;
          right: 0.75rem;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1.1rem;
          padding: 0.25rem;
          line-height: 1;
          opacity: 0.6;
          transition: opacity 0.2s;
        }
        .password-toggle:hover {
          opacity: 1;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }
        .form-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #8b5e3c;
        }
        .form-group input {
          padding: 0.8rem 1rem;
          border: 2px solid #f0d9c0;
          border-radius: 1rem;
          font-size: 1rem;
          transition: all 0.25s;
          outline: none;
          font-family: inherit;
          background: #fffcf8;
        }
        .form-group input:focus {
          border-color: #ff9a56;
          box-shadow: 0 0 0 3px rgba(255,154,86,0.18);
          background: #fff;
        }
        .form-group small {
          font-size: 0.78rem;
          color: #c9a07a;
        }
        .submit-btn {
          padding: 0.9rem;
          border: none;
          border-radius: 1rem;
          color: white;
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s;
          margin-top: 0.5rem;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 50px;
          letter-spacing: 0.02em;
        }
        .submit-btn.student {
          background: linear-gradient(135deg, #ff9a56, #ff6b6b);
          box-shadow: 0 6px 20px rgba(255,107,107,0.3);
        }
        .submit-btn.student:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(255,107,107,0.45);
        }
        .submit-btn.teacher {
          background: linear-gradient(135deg, #2ecc71, #27ae60);
          box-shadow: 0 6px 20px rgba(46,204,113,0.3);
        }
        .submit-btn.teacher:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(46,204,113,0.45);
        }
        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .spinner {
          width: 22px;
          height: 22px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        
        .switch-text {
          text-align: center;
          color: #b07040;
          font-size: 0.875rem;
          margin: 0;
        }
        .link-btn {
          background: none;
          border: none;
          color: #e74c3c;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.875rem;
          text-decoration: underline;
          font-family: inherit;
        }
        .link-btn:hover {
          color: #c0392b;
        }
        .setup-notice {
          background: #f0fff4;
          border: 1px solid #a7f3d0;
          color: #065f46;
          padding: 0.75rem 1rem;
          border-radius: 1rem;
          font-size: 0.875rem;
          line-height: 1.5;
        }
        .reset-confirm {
          background: linear-gradient(135deg, #fffbeb, #fef3c7);
          border: 1.5px solid #f59e0b;
          padding: 1.25rem 1rem;
          border-radius: 1rem;
          text-align: center;
        }
        .reset-confirm p {
          margin: 0;
          color: #92400e;
          font-size: 0.95rem;
          line-height: 1.5;
        }
        .reset-note {
          font-size: 0.8rem !important;
          color: #b45309 !important;
          margin-top: 0.35rem !important;
        }
        .reset-actions {
          display: flex;
          gap: 0.6rem;
          margin-top: 1rem;
        }
        .reset-btn {
          flex: 1;
          padding: 0.7rem;
          border: none;
          border-radius: 0.75rem;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 42px;
        }
        .reset-btn.confirm {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: white;
          box-shadow: 0 4px 12px rgba(245,158,11,0.3);
        }
        .reset-btn.confirm:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(245,158,11,0.4);
        }
        .reset-btn.cancel {
          background: #f5f5f4;
          color: #78716c;
          border: 1px solid #d6d3d1;
        }
        .reset-btn.cancel:hover:not(:disabled) {
          background: #e7e5e4;
        }
        .reset-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .link-btn.forgot {
          color: #d97706;
          text-decoration: none;
          font-size: 0.85rem;
          transition: color 0.2s;
        }
        .link-btn.forgot:hover {
          color: #b45309;
          text-decoration: underline;
        }
        .login-footer {
          text-align: center;
          margin-top: 1.5rem;
          padding-top: 1rem;
          border-top: 1px dashed #f0d9c0;
        }
        .login-footer p {
          color: #c9a07a;
          font-size: 0.78rem;
          margin: 0;
        }
        .login-credit {
          margin-top: 0.5rem !important;
          font-style: italic;
          color: #e67e22 !important;
          font-weight: 500;
          letter-spacing: 0.02em;
        }
        @media (max-width: 480px) {
          .login-container {
            padding: 1.5rem 1.25rem;
            border-radius: 1.5rem;
          }
          .login-header h1 { font-size: 1.5rem; }
          .doodle { font-size: 1.5rem !important; opacity: 0.35; }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
