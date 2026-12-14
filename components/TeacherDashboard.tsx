import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getGeminiApiKey, saveGeminiApiKey, validateGeminiApiKey, getApiKeyPool, saveApiKeyPool } from '../services/settingsService';
import { clearApiKeyCache } from '../services/geminiService';
import { database } from '../services/firebase';
import { ref, get, set, update, remove, query, orderByChild, equalTo } from 'firebase/database';
import { getAllStudentsProgress, getAllQuizHistory } from '../services/progressService';
import { TOPICS } from '../types';

import { getGoogleSheetSettings, saveGoogleSheetSettings, testGoogleSheetConnection, syncAllDataToGoogleSheet } from '../services/googleSheetService';
import { GoogleSheetGuideModal } from './GoogleSheetGuideModal';

interface StudentInfo {
  uid: string;
  fullName: string;
  className: string;
  school: string;
  ward: string;
  username: string;
  createdAt: number;
  teacherUid?: string;
}

const TeacherDashboard: React.FC = () => {
  const { profile, isAdmin, signOut, changeTeacherPassword, deleteStudent, error: authError, clearError } = useAuth();
  const [currentTab, setCurrentTab] = useState<'overview' | 'students' | 'sheets' | 'settings'>('overview');
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [progressData, setProgressData] = useState<Record<string, any>>({});
  const [quizData, setQuizData] = useState<Record<string, any>>({});
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentInfo | null>(null);

  // Google Sheet states
  const [sheetUrl, setSheetUrl] = useState('');
  const [autoSyncSheet, setAutoSyncSheet] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | undefined>(undefined);
  const [sheetTesting, setSheetTesting] = useState(false);
  const [sheetSyncing, setSheetSyncing] = useState(false);
  const [sheetMessage, setSheetMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const [keyLoading, setKeyLoading] = useState(false);
  const [keyMessage, setKeyMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Multi-key pool states
  const [keyPool, setKeyPool] = useState<string[]>([]);
  const [newKeyInput, setNewKeyInput] = useState('');
  const [poolLoading, setPoolLoading] = useState(false);
  const [poolMessage, setPoolMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  // Change password states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Delete student states
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Key validation states
  const [keyStatuses, setKeyStatuses] = useState<Record<string, 'checking' | 'ok' | 'quota' | 'invalid'>>({});
  const [isCheckingKeys, setIsCheckingKeys] = useState(false);
  const [checkKeysSummary, setCheckKeysSummary] = useState<string | null>(null);

  // Teacher one-time activation codes (admin only)
  interface TeacherCode { code: string; used: boolean; createdAt: number; note?: string; usedBy?: string; usedAt?: number; }
  const [teacherCodes, setTeacherCodes] = useState<TeacherCode[]>([]);
  const [teacherNames, setTeacherNames] = useState<Record<string, string>>({});
  const [newCodeNote, setNewCodeNote] = useState('');
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeMessage, setCodeMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Tải danh sách mã kích hoạt GV + tên giáo viên (chỉ admin)
  const loadTeacherCodes = async () => {
    const [codesSnap, teachersSnap] = await Promise.all([
      get(ref(database, 'teacherCodes')),
      get(ref(database, 'publicTeachers'))
    ]);
    const list: TeacherCode[] = [];
    if (codesSnap.exists()) {
      Object.entries(codesSnap.val()).forEach(([code, v]: [string, any]) => {
        list.push({ code, used: v.used === true, createdAt: v.createdAt || 0, note: v.note, usedBy: v.usedBy, usedAt: v.usedAt });
      });
    }
    list.sort((a, b) => b.createdAt - a.createdAt);
    setTeacherCodes(list);
    const names: Record<string, string> = {};
    if (teachersSnap.exists()) {
      Object.entries(teachersSnap.val()).forEach(([uid, v]: [string, any]) => { names[uid] = v.fullName; });
    }
    setTeacherNames(names);
  };

  // Fetch data
  useEffect(() => {
    if (!profile) return;
    const fetchData = async () => {
      setDataLoading(true);
      try {
        // Học sinh: GV thường chỉ đọc được học sinh của mình (query theo teacherUid, đúng Security Rules).
        // Admin đọc toàn bộ để xử lý cả học sinh cũ chưa gán giáo viên.
        const usersSnap = isAdmin
          ? await get(ref(database, 'users'))
          : await get(query(ref(database, 'users'), orderByChild('teacherUid'), equalTo(profile.uid)));
        const studentList: StudentInfo[] = [];
        if (usersSnap.exists()) {
          Object.entries(usersSnap.val()).forEach(([uid, data]: [string, any]) => {
            if (data.role !== 'student') return;
            // 1. Học sinh đã chọn đúng giáo viên hiện tại
            // 2. Admin còn quản lý học sinh cũ (chưa có teacherUid)
            const belongsToCurrentTeacher = data.teacherUid === profile.uid || (isAdmin && !data.teacherUid);
            if (belongsToCurrentTeacher) {
              studentList.push({
                uid,
                fullName: data.fullName,
                className: data.className,
                school: data.school || '',
                ward: data.ward || '',
                username: data.username,
                createdAt: data.createdAt,
                teacherUid: data.teacherUid
              });
            }
          });
          studentList.sort((a, b) => a.className.localeCompare(b.className) || a.fullName.localeCompare(b.fullName));
        }
        setStudents(studentList);

        // Get progress and quiz data (chỉ của học sinh thuộc quyền quản lý)
        const uids = studentList.map(s => s.uid);
        const [progress, quizHistory] = await Promise.all([
          getAllStudentsProgress(uids),
          getAllQuizHistory(uids)
        ]);
        setProgressData(progress);
        setQuizData(quizHistory);

        // Cấu hình hệ thống dùng chung: chỉ admin quản lý
        if (isAdmin) {
          const key = await getGeminiApiKey();
          if (key) {
            setSavedKey(key);
            setApiKey(key);
          }

          const pool = await getApiKeyPool();
          setKeyPool(pool);

          await loadTeacherCodes();

          const sheetSettings = await getGoogleSheetSettings();
          setSheetUrl(sheetSettings.webAppUrl || '');
          setAutoSyncSheet(sheetSettings.autoSync || false);
          setLastSyncedAt(sheetSettings.lastSyncedAt);
        }
      } catch (err) {
        console.error('Error fetching teacher data:', err);
      }
      setDataLoading(false);
    };
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.uid, isAdmin]);

  // Google Sheet Handler Functions
  const handleSaveSheetUrl = async () => {
    if (!sheetUrl.trim()) return;
    setSheetTesting(true);
    setSheetMessage(null);
    const isOk = await testGoogleSheetConnection(sheetUrl.trim());
    if (isOk) {
      await saveGoogleSheetSettings({
        webAppUrl: sheetUrl.trim(),
        autoSync: autoSyncSheet,
        lastSyncedAt
      });
      setSheetMessage({ type: 'success', text: '✅ Kết nối thành công! Đã lưu Google Sheet Web App URL.' });
    } else {
      setSheetMessage({ type: 'error', text: '❌ Kết nối thất bại. Vui lòng kiểm tra lại URL Web App Google Apps Script.' });
    }
    setSheetTesting(false);
  };

  const handleToggleAutoSync = async (enabled: boolean) => {
    setAutoSyncSheet(enabled);
    await saveGoogleSheetSettings({
      webAppUrl: sheetUrl.trim(),
      autoSync: enabled,
      lastSyncedAt
    });
    setSheetMessage({ type: 'info', text: enabled ? '⚡ Đã bật tự động đẩy bài làm Quiz sang Google Sheet.' : '⏸️ Đã tắt tự động đẩy bài Quiz.' });
  };

  const handleSyncAllNow = async () => {
    if (!sheetUrl.trim()) {
      setSheetMessage({ type: 'error', text: 'Vui lòng nhập Google Sheet Web App URL trước khi đồng bộ!' });
      return;
    }
    setSheetSyncing(true);
    setSheetMessage(null);
    const res = await syncAllDataToGoogleSheet(sheetUrl.trim(), students, progressData, quizData, TOPICS);
    if (res.success) {
      setLastSyncedAt(Date.now());
      setSheetMessage({ type: 'success', text: res.message });
    } else {
      setSheetMessage({ type: 'error', text: res.message });
    }
    setSheetSyncing(false);
  };

  // Unique classes
  const classes = ['all', ...Array.from(new Set(students.map(s => s.className))).sort()];

  // Filtered students
  const filteredStudents = selectedClass === 'all'
    ? students
    : students.filter(s => s.className === selectedClass);

  // Stats
  const getStudentStats = (uid: string) => {
    const progress = progressData[uid] || {};
    const viewedTopics = progress.viewedTopics ? Object.keys(progress.viewedTopics).length : 0;
    const totalAnswered = progress.totalQuestionsAnswered || 0;

    const quizzes = quizData[uid] || {};
    const quizList = Object.values(quizzes) as any[];
    const avgScore = quizList.length > 0
      ? Math.round(quizList.reduce((sum: number, q: any) => sum + ((q.score / q.totalQuestions) * 100), 0) / quizList.length)
      : 0;
    const lastActive = quizList.length > 0
      ? Math.max(...quizList.map((q: any) => q.completedAt || 0))
      : 0;

    return { viewedTopics, totalAnswered, quizCount: quizList.length, avgScore, lastActive };
  };

  // Save API Key (single - backward compatible)
  const handleSaveKey = async () => {
    if (!apiKey.trim()) return;
    setKeyLoading(true);
    setKeyMessage(null);
    try {
      const isValid = await validateGeminiApiKey(apiKey.trim());
      if (!isValid) {
        setKeyMessage({ type: 'error', text: 'API Key không hợp lệ. Vui lòng kiểm tra lại.' });
        setKeyLoading(false);
        return;
      }
      await saveGeminiApiKey(apiKey.trim());
      setSavedKey(apiKey.trim());
      // Cũng thêm vào pool nếu chưa có
      if (!keyPool.includes(apiKey.trim())) {
        const newPool = [...keyPool, apiKey.trim()];
        await saveApiKeyPool(newPool);
        setKeyPool(newPool);
      }
      clearApiKeyCache();
      setKeyMessage({ type: 'success', text: '✅ API Key đã được lưu thành công!' });
    } catch {
      setKeyMessage({ type: 'error', text: 'Lưu thất bại. Vui lòng thử lại.' });
    }
    setKeyLoading(false);
  };

  // Thêm key mới vào pool
  const handleAddKeyToPool = async () => {
    const key = newKeyInput.trim();
    if (!key) return;
    if (keyPool.includes(key)) {
      setPoolMessage({ type: 'error', text: 'Key này đã có trong danh sách.' });
      return;
    }
    setPoolLoading(true);
    setPoolMessage(null);
    try {
      const isValid = await validateGeminiApiKey(key);
      if (!isValid) {
        setPoolMessage({ type: 'error', text: 'API Key không hợp lệ. Vui lòng kiểm tra lại.' });
        setPoolLoading(false);
        return;
      }
      const newPool = [...keyPool, key];
      await saveApiKeyPool(newPool);
      setKeyPool(newPool);
      setNewKeyInput('');
      clearApiKeyCache();
      setPoolMessage({ type: 'success', text: `✅ Đã thêm key thành công! Tổng: ${newPool.length} key.` });
    } catch {
      setPoolMessage({ type: 'error', text: 'Thêm key thất bại.' });
    }
    setPoolLoading(false);
  };

  // Xóa key khỏi pool
  const handleRemoveKeyFromPool = async (keyToRemove: string) => {
    const newPool = keyPool.filter(k => k !== keyToRemove);
    await saveApiKeyPool(newPool);
    setKeyPool(newPool);
    clearApiKeyCache();
    setPoolMessage({ type: 'success', text: `Đã xóa key. Còn lại: ${newPool.length} key.` });
  };

  // Change password
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) return;
    setPwLoading(true);
    setPwMessage(null);
    clearError();
    try {
      await changeTeacherPassword(oldPassword, newPassword);
      setPwMessage({ type: 'success', text: '✅ Đổi mật khẩu thành công!' });
      setOldPassword('');
      setNewPassword('');
    } catch {
      setPwMessage({ type: 'error', text: authError || 'Đổi mật khẩu thất bại.' });
    }
    setPwLoading(false);
  };

  // Delete student
  const handleDeleteStudent = async (uid: string) => {
    try {
      await deleteStudent(uid);
      setStudents(prev => prev.filter(s => s.uid !== uid));
      setDeleteConfirm(null);
      if (selectedStudent?.uid === uid) setSelectedStudent(null);
      // Lưu ý: Tài khoản Firebase Auth chưa bị xóa (cần Admin SDK)
      // Nhưng profile đã bị xóa → nếu HS login lại sẽ thấy trang đăng nhập (profile=null)
      setPoolMessage({ type: 'success', text: '✅ Đã xóa dữ liệu học sinh. (Tài khoản đăng nhập sẽ tự hết hạn nếu HS không đăng nhập lại.)' });
    } catch {
      // error handled in context
    }
  };

  // Check all API keys
  const handleCheckAllKeys = async () => {
    if (keyPool.length === 0) return;
    setIsCheckingKeys(true);
    setCheckKeysSummary(null);
    const statuses: Record<string, 'checking' | 'ok' | 'quota' | 'invalid'> = {};
    keyPool.forEach(k => { statuses[k] = 'checking'; });
    setKeyStatuses({ ...statuses });

    let okCount = 0, quotaCount = 0, invalidCount = 0;

    for (const key of keyPool) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'Say OK' }] }],
              generationConfig: { maxOutputTokens: 5 }
            })
          }
        );
        if (res.ok) {
          statuses[key] = 'ok';
          okCount++;
        } else if (res.status === 429) {
          statuses[key] = 'quota';
          quotaCount++;
        } else {
          statuses[key] = 'invalid';
          invalidCount++;
        }
      } catch {
        statuses[key] = 'invalid';
        invalidCount++;
      }
      setKeyStatuses({ ...statuses });
    }

    setCheckKeysSummary(`✅ Hoạt động: ${okCount} | ⏳ Hết quota: ${quotaCount} | ❌ Lỗi: ${invalidCount}`);
    setIsCheckingKeys(false);
  };

  // Sinh mã kích hoạt GV dùng một lần (chỉ admin) — dùng crypto để mã khó đoán
  const generateCodeString = () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bỏ ký tự dễ nhầm (0/O, 1/I)
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const body = Array.from(bytes, b => alphabet[b % alphabet.length]).join('');
    return `GV-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
  };

  const handleCreateTeacherCode = async () => {
    if (!isAdmin || !profile) return;
    setCodeLoading(true);
    setCodeMessage(null);
    try {
      const code = generateCodeString();
      await set(ref(database, `teacherCodes/${code}`), {
        used: false,
        createdAt: Date.now(),
        createdBy: profile.uid,
        ...(newCodeNote.trim() ? { note: newCodeNote.trim().slice(0, 100) } : {})
      });
      setNewCodeNote('');
      await loadTeacherCodes();
      setCodeMessage({ type: 'success', text: `✅ Đã tạo mã: ${code} — mã chỉ dùng được 1 lần.` });
    } catch (err: any) {
      setCodeMessage({ type: 'error', text: 'Tạo mã thất bại: ' + err.message });
    }
    setCodeLoading(false);
  };

  const handleRevokeTeacherCode = async (code: string) => {
    if (!isAdmin) return;
    setCodeLoading(true);
    setCodeMessage(null);
    try {
      await remove(ref(database, `teacherCodes/${code}`));
      await loadTeacherCodes();
      setCodeMessage({ type: 'success', text: '✅ Đã thu hồi mã.' });
    } catch (err: any) {
      setCodeMessage({ type: 'error', text: 'Thu hồi thất bại: ' + err.message });
    }
    setCodeLoading(false);
  };

  // Admin gán học sinh cũ (chưa có giáo viên) hoặc chuyển học sinh sang giáo viên khác
  const handleAssignStudent = async (uid: string, teacherUid: string) => {
    if (!isAdmin || !teacherUid) return;
    try {
      await update(ref(database, `users/${uid}`), { teacherUid });
      setStudents(prev => prev.map(s => s.uid === uid ? { ...s, teacherUid } : s));
    } catch (err: any) {
      alert('Gán giáo viên thất bại: ' + err.message);
    }
  };

  const formatDate = (ts: number) => ts ? new Date(ts).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
  const formatDateTime = (ts: number) => ts ? new Date(ts).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';

  if (dataLoading) {
    return (
      <div className="td-loading">
        <div className="td-spinner"></div>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="teacher-dashboard">
      {/* Header */}
      <header className="td-header">
        <div className="td-header-left">
          <div className="td-logo">👩‍🏫</div>
          <div>
            <h1>Teacher Dashboard</h1>
            <p>English Tutor Grade 9</p>
          </div>
        </div>
        <button onClick={signOut} className="td-logout-btn">
          🚪 Đăng xuất
        </button>
      </header>

      {/* Tabs */}
      <nav className="td-nav">
        {(['overview', 'students', 'sheets', 'settings'] as const).filter(tab => isAdmin || tab !== 'sheets').map(tab => (
          <button key={tab} onClick={() => { setCurrentTab(tab); setSelectedStudent(null); }}
            className={`td-nav-btn ${currentTab === tab ? 'active' : ''}`}>
            {tab === 'overview' ? '📊 Tổng quan' : tab === 'students' ? '👥 Học sinh' : tab === 'sheets' ? '📈 Google Sheets' : '⚙️ Cài đặt'}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="td-content">
        {/* Overview */}
        {currentTab === 'overview' && (
          <div className="td-overview">
            <div className="td-stat-grid">
              <div className="td-stat-card blue">
                <div className="td-stat-number">{students.length}</div>
                <div className="td-stat-label">Học sinh đăng ký</div>
              </div>
              <div className="td-stat-card green">
                <div className="td-stat-number">{classes.length - 1}</div>
                <div className="td-stat-label">Lớp học</div>
              </div>
              <div className="td-stat-card purple">
                <div className="td-stat-number">
                  {students.length > 0
                    ? Math.round(students.reduce((sum, s) => sum + getStudentStats(s.uid).viewedTopics, 0) / students.length)
                    : 0}
                </div>
                <div className="td-stat-label">TB Topics/HS</div>
              </div>
              <div className="td-stat-card orange">
                <div className="td-stat-number">{savedKey ? '✅' : '❌'}</div>
                <div className="td-stat-label">API Key</div>
              </div>
              <div className="td-stat-card green" style={{ borderColor: '#059669', cursor: 'pointer' }} onClick={() => setCurrentTab('sheets')}>
                <div className="td-stat-number">{sheetUrl ? '📊' : '⚪'}</div>
                <div className="td-stat-label">{sheetUrl ? 'Sheets Connected' : 'Chưa nối Sheet'}</div>
              </div>
            </div>

            {!savedKey && (
              <div className="td-alert warning">
                ⚠️ <strong>Chưa cấu hình API Key!</strong> Hãy vào tab <strong>Cài đặt</strong> để nhập Gemini API Key. Học sinh chưa thể sử dụng app.
              </div>
            )}

            {isAdmin && !sheetUrl && (
              <div className="td-alert warning" style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#047857' }}>
                📊 <strong>Báo cáo Google Sheets:</strong> Chưa kết nối với Google Sheet. Hãy vào tab <button onClick={() => setCurrentTab('sheets')} className="underline font-bold text-emerald-800">Google Sheets</button> để cấu hình đồng bộ tự động!
              </div>
            )}

            {/* Top Active Students */}
            <div className="td-section">
              <h2>🏆 Học sinh tích cực nhất</h2>
              <div className="td-table-wrapper">
                <table className="td-table">
                  <thead>
                    <tr><th>Tên</th><th>Lớp</th><th>Trường</th><th>Topics</th><th>Quiz</th><th>Điểm TB</th></tr>
                  </thead>
                  <tbody>
                    {students
                      .map(s => ({ ...s, stats: getStudentStats(s.uid) }))
                      .sort((a, b) => b.stats.quizCount - a.stats.quizCount)
                      .slice(0, 10)
                      .map((s, i) => (
                        <tr key={s.uid}>
                          <td><span className="td-rank">{i + 1}</span> {s.fullName}</td>
                          <td>{s.className}</td>
                          <td>{s.school}</td>
                          <td>{s.stats.viewedTopics}/{TOPICS.length}</td>
                          <td>{s.stats.quizCount}</td>
                          <td><span className={`td-score ${s.stats.avgScore >= 70 ? 'good' : s.stats.avgScore >= 50 ? 'ok' : 'low'}`}>{s.stats.avgScore}%</span></td>
                        </tr>
                      ))}
                    {students.length === 0 && (
                      <tr><td colSpan={6} className="td-empty">Chưa có học sinh nào đăng ký</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Students */}
        {currentTab === 'students' && !selectedStudent && (
          <div className="td-students">
            <div className="td-filter">
              <label>Lọc theo lớp:</label>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                {classes.map(c => (
                  <option key={c} value={c}>{c === 'all' ? 'Tất cả lớp' : `Lớp ${c}`}</option>
                ))}
              </select>
              <span className="td-count">{filteredStudents.length} học sinh</span>
            </div>

            <div className="td-table-wrapper">
              <table className="td-table">
                <thead>
                  <tr><th>Họ tên</th><th>Lớp</th><th>Trường</th><th>Xã/Phường</th><th>Topics</th><th>Quiz</th><th>Điểm TB</th><th>Hoạt động</th><th></th></tr>
                </thead>
                <tbody>
                  {filteredStudents.map(s => {
                    const stats = getStudentStats(s.uid);
                    return (
                      <tr key={s.uid}>
                        <td className="td-name">{s.fullName}</td>
                        <td>{s.className}</td>
                        <td>{s.school}</td>
                        <td className="td-username">{s.ward}</td>
                        <td>{stats.viewedTopics}/{TOPICS.length}</td>
                        <td>{stats.quizCount}</td>
                        <td><span className={`td-score ${stats.avgScore >= 70 ? 'good' : stats.avgScore >= 50 ? 'ok' : 'low'}`}>{stats.avgScore}%</span></td>
                        <td className="td-date">{formatDate(stats.lastActive)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                            {isAdmin && (
                              <select
                                value={s.teacherUid || ''}
                                onChange={e => handleAssignStudent(s.uid, e.target.value)}
                                title="Gán giáo viên phụ trách"
                                style={{ fontSize: '0.75rem', maxWidth: '9rem' }}
                              >
                                {!s.teacherUid && <option value="">Chưa gán GV</option>}
                                {Object.entries(teacherNames).map(([uid, name]) => (
                                  <option key={uid} value={uid}>{name}</option>
                                ))}
                              </select>
                            )}
                            <button className="td-view-btn" onClick={() => setSelectedStudent(s)}>
                              Xem
                            </button>
                            {deleteConfirm === s.uid ? (
                              <>
                                <button className="td-delete-btn confirm" onClick={() => handleDeleteStudent(s.uid)}>
                                  Xác nhận xóa
                                </button>
                                <button className="td-delete-btn cancel" onClick={() => setDeleteConfirm(null)}>
                                  Hủy
                                </button>
                              </>
                            ) : (
                              <button className="td-delete-btn" onClick={() => setDeleteConfirm(s.uid)}>
                                Xóa
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredStudents.length === 0 && (
                    <tr><td colSpan={9} className="td-empty">Không có học sinh</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Student Detail */}
        {currentTab === 'students' && selectedStudent && (
          <div className="td-student-detail">
            <button className="td-back-btn" onClick={() => setSelectedStudent(null)}>← Quay lại danh sách</button>
            <div className="td-profile-card">
              <div className="td-avatar">{selectedStudent.fullName.charAt(0)}</div>
              <div>
                <h2>{selectedStudent.fullName}</h2>
                <p>Lớp {selectedStudent.className} • {selectedStudent.school} • {selectedStudent.ward}</p>
                <p className="td-joined">Tham gia: {formatDate(selectedStudent.createdAt)}</p>
              </div>
            </div>

            {/* Quiz History */}
            <div className="td-section">
              <h3>📝 Lịch sử Quiz</h3>
              <div className="td-table-wrapper">
                <table className="td-table">
                  <thead>
                    <tr><th>Thời gian</th><th>Chủ điểm</th><th>Điểm</th><th>Số lỗi</th></tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const quizzes = quizData[selectedStudent.uid] || {};
                      const quizList = Object.values(quizzes) as any[];
                      quizList.sort((a: any, b: any) => (b.completedAt || 0) - (a.completedAt || 0));
                      if (quizList.length === 0) {
                        return <tr><td colSpan={4} className="td-empty">Chưa làm quiz nào</td></tr>;
                      }
                      return quizList.map((q: any, i: number) => (
                        <tr key={i}>
                          <td className="td-date">{formatDateTime(q.completedAt)}</td>
                          <td>{q.topicTitle}</td>
                          <td><span className={`td-score ${(q.score / q.totalQuestions * 100) >= 70 ? 'good' : 'low'}`}>{q.score}/{q.totalQuestions}</span></td>
                          <td>{q.errorCount}</td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Settings */}
        {currentTab === 'settings' && (
          <div className="td-settings space-y-6">
            {/* Cấu hình dùng chung toàn hệ thống — chỉ Admin */}
            {isAdmin && (
            <>
            {/* Google Sheets Config in Settings */}
            <div className="td-section bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
              <h2>📊 Kết nối Google Sheets - Tự Động Báo Cáo Học Tập</h2>
              <p className="td-desc">
                Kết nối với file Google Sheet để xuất báo cáo kết quả học tập, sỉ số, bảng điểm quiz và phân tích điểm yếu học sinh.
              </p>
              
              <div className="td-key-form my-3">
                <input
                  type="text"
                  value={sheetUrl}
                  onChange={e => { setSheetUrl(e.target.value); setSheetMessage(null); }}
                  placeholder="Dán Web App URL (https://script.google.com/macros/s/.../exec)"
                  className="td-key-input"
                />
                <button
                  onClick={handleSaveSheetUrl}
                  disabled={sheetTesting || !sheetUrl.trim()}
                  className="td-key-save bg-emerald-600 hover:bg-emerald-700"
                >
                  {sheetTesting ? '⏳ Đang test...' : '🧪 Test & Lưu URL'}
                </button>
              </div>

              {sheetMessage && (
                <div className={`td-alert ${sheetMessage.type === 'success' ? 'success' : sheetMessage.type === 'info' ? 'info' : 'error'} mb-3`}>
                  {sheetMessage.text}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => setIsGuideModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                >
                  📖 Xem hướng dẫn 4 bước tạo Google Sheet
                </button>

                <button
                  onClick={handleSyncAllNow}
                  disabled={sheetSyncing || !sheetUrl.trim()}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all shadow-md disabled:opacity-60 flex items-center gap-2"
                >
                  {sheetSyncing ? '⏳ Đang đẩy dữ liệu...' : '📊 Đồng bộ dữ liệu sang Google Sheet ngay'}
                </button>
              </div>
            </div>

            {/* Multi-key Pool */}
            <div className="td-section">
              <h2>🔑 Quản lý API Keys (Nhiều key)</h2>
              <p className="td-desc">
                Mỗi key free tier cho phép <strong>~500 lượt AI/ngày</strong> (đủ cho ~50 học sinh).
                Hệ thống sẽ <strong>tự động xoay vòng</strong> — khi key nào hết lượt sẽ tự chuyển sang key khác.
                <br/>Tạo key tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a> (mỗi tài khoản Google = 1 key miễn phí).
              </p>

              {/* Danh sách key hiện có */}
              {keyPool.length > 0 && (
                <div className="td-keypool-list">
                  <div className="td-keypool-header">
                    <strong>📋 {keyPool.length} key trong hệ thống</strong>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className="td-keypool-capacity">~{keyPool.length * 500} lượt/ngày</span>
                      <button
                        onClick={handleCheckAllKeys}
                        disabled={isCheckingKeys}
                        className="td-check-keys-btn"
                      >
                        {isCheckingKeys ? '⏳ Đang kiểm tra...' : '🧪 Kiểm tra key'}
                      </button>
                    </div>
                  </div>
                  {checkKeysSummary && (
                    <div className="td-alert success" style={{ marginBottom: '0.75rem', marginTop: 0 }}>
                      {checkKeysSummary}
                    </div>
                  )}
                  {keyPool.map((k, i) => (
                    <div key={i} className="td-keypool-item">
                      <span className="td-keypool-index">#{i + 1}</span>
                      <code className="td-keypool-key">{k.substring(0, 10)}...{k.substring(k.length - 4)}</code>
                      {keyStatuses[k] && (
                        <span className={`td-key-status td-key-status--${keyStatuses[k]}`}>
                          {keyStatuses[k] === 'checking' ? '⏳' : keyStatuses[k] === 'ok' ? '✅' : keyStatuses[k] === 'quota' ? '⏳ Hết quota' : '❌'}
                        </span>
                      )}
                      <button 
                        className="td-keypool-remove" 
                        onClick={() => handleRemoveKeyFromPool(k)}
                        title="Xóa key này"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Thêm key mới */}
              <div className="td-key-form">
                <input
                  type="text"
                  value={newKeyInput}
                  onChange={e => { setNewKeyInput(e.target.value); setPoolMessage(null); }}
                  placeholder="Dán API Key mới vào đây (AIzaSy...)"
                  className="td-key-input"
                  onKeyDown={e => e.key === 'Enter' && handleAddKeyToPool()}
                />
                <button onClick={handleAddKeyToPool} disabled={poolLoading || !newKeyInput.trim()} className="td-key-save">
                  {poolLoading ? '⏳ Đang kiểm tra...' : '➕ Thêm Key'}
                </button>
              </div>
              {poolMessage && (
                <div className={`td-alert ${poolMessage.type === 'success' ? 'success' : 'error'}`}>
                  {poolMessage.text}
                </div>
              )}

              {keyPool.length === 0 && (
                <div className="td-alert warning">
                  ⚠️ Chưa có API Key nào! Học sinh chưa thể sử dụng tính năng AI.
                </div>
              )}
            </div>
            </>
            )}

            {/* Đổi mật khẩu */}
            <div className="td-section">
              <h2>🔐 Đổi mật khẩu Giáo viên</h2>
              <div className="td-key-form">
                <input
                  type="password"
                  value={oldPassword}
                  onChange={e => { setOldPassword(e.target.value); setPwMessage(null); }}
                  placeholder="Mật khẩu cũ"
                  className="td-key-input"
                  style={{ fontFamily: 'inherit' }}
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={e => { setNewPassword(e.target.value); setPwMessage(null); }}
                  placeholder="Mật khẩu mới (ít nhất 6 ký tự)"
                  className="td-key-input"
                  style={{ fontFamily: 'inherit' }}
                />
                <button onClick={handleChangePassword} disabled={pwLoading || !oldPassword || !newPassword} className="td-key-save">
                  {pwLoading ? '⏳ Đang xử lý...' : '🔐 Đổi mật khẩu'}
                </button>
              </div>
              {pwMessage && (
                <div className={`td-alert ${pwMessage.type === 'success' ? 'success' : 'error'}`}>
                  {pwMessage.text}
                </div>
              )}
            </div>

            {/* Quản lý Mã kích hoạt Giáo viên dùng một lần (chỉ Admin) */}
            {isAdmin && (
            <div className="td-section">
              <h2>🔑 Cấp mã kích hoạt cho Giáo viên</h2>
              <p className="td-desc">
                Mỗi mã chỉ dùng được <strong>một lần</strong> cho một giáo viên. Tạo mã, gửi riêng cho giáo viên đó;
                sau khi đăng ký thành công mã sẽ tự vô hiệu. Có thể thu hồi mã chưa dùng bất kỳ lúc nào.
              </p>
              <div className="td-key-form">
                <input
                  type="text"
                  value={newCodeNote}
                  onChange={e => { setNewCodeNote(e.target.value); setCodeMessage(null); }}
                  placeholder="Ghi chú (tuỳ chọn): tên GV được cấp mã"
                  className="td-key-input"
                  maxLength={100}
                />
                <button onClick={handleCreateTeacherCode} disabled={codeLoading} className="td-key-save">
                  {codeLoading ? '⏳ Đang xử lý...' : '➕ Tạo mã mới'}
                </button>
              </div>
              {codeMessage && (
                <div className={`td-alert ${codeMessage.type === 'success' ? 'success' : 'error'}`}>
                  {codeMessage.text}
                </div>
              )}
              {teacherCodes.length > 0 && (
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {teacherCodes.map(c => (
                    <div key={c.code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.5rem 0.75rem', border: '1px solid #e2e8f0', borderRadius: '0.5rem', opacity: c.used ? 0.7 : 1 }}>
                      <div>
                        <code style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', fontWeight: 600, color: '#0f172a' }}>{c.code}</code>
                        {c.note && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#475569' }}>{c.note}</span>}
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
                          {c.used
                            ? `✅ Đã dùng bởi ${teacherNames[c.usedBy || ''] || c.usedBy || '—'} (${formatDate(c.usedAt || 0)})`
                            : `🟢 Chưa dùng — tạo ${formatDate(c.createdAt)}`}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        {!c.used && (
                          <button className="td-view-btn" onClick={() => navigator.clipboard?.writeText(c.code)}>Sao chép</button>
                        )}
                        <button className="td-delete-btn" disabled={codeLoading} onClick={() => handleRevokeTeacherCode(c.code)}>
                          {c.used ? 'Xóa' : 'Thu hồi'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}
          </div>
        )}

        {/* Google Sheets */}
        {currentTab === 'sheets' && (
          <div className="td-sheets space-y-6">
            {/* Header Card */}
            <div className="td-section flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/60">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-1">
                  <span>📊</span> Kết nối Google Sheets - Tự Động Báo Cáo
                </h2>
                <p className="td-desc text-slate-600 text-sm">
                  Xuất và đồng bộ kết quả học tập của học sinh trực tiếp sang file Google Sheet cá nhân hoặc của trường.
                </p>
              </div>
              <button
                onClick={() => setIsGuideModalOpen(true)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-md shadow-emerald-200 shrink-0 flex items-center justify-center gap-2"
              >
                <span>📖</span> Xem hướng dẫn 4 bước
              </button>
            </div>

            {/* URL Config & Sync Card */}
            <div className="td-section">
              <h3 className="text-lg font-bold text-slate-800 mb-3">⚙️ Cấu hình Google Sheet Web App URL</h3>
              <p className="td-desc mb-4">
                Dán đường dẫn **Web App URL** tạo từ Google Apps Script để kết nối trực tiếp với trang tính của bạn.
              </p>

              <div className="flex flex-col md:flex-row gap-2 mb-3">
                <input
                  type="text"
                  value={sheetUrl}
                  onChange={e => { setSheetUrl(e.target.value); setSheetMessage(null); }}
                  placeholder="Dán Web App URL (https://script.google.com/macros/s/.../exec)"
                  className="td-key-input flex-1"
                />
                <button
                  onClick={handleSaveSheetUrl}
                  disabled={sheetTesting || !sheetUrl.trim()}
                  className="td-key-save bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
                >
                  {sheetTesting ? '⏳ Đang test...' : '🧪 Test & Lưu kết nối'}
                </button>
              </div>

              {sheetMessage && (
                <div className={`td-alert ${sheetMessage.type === 'success' ? 'success' : sheetMessage.type === 'info' ? 'info' : 'error'} mb-4`}>
                  {sheetMessage.text}
                </div>
              )}

              {/* Auto Sync Toggle */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200 my-4">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">⚡ Tự động đồng bộ kết quả (Auto-Sync)</h4>
                  <p className="text-xs text-slate-500">Tự động đẩy thông tin bài làm mới nhất sang Google Sheet ngay khi học sinh hoàn thành Quiz.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSyncSheet}
                    onChange={e => handleToggleAutoSync(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Sync Action Button */}
              <div className="p-6 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg shadow-emerald-200">
                <div>
                  <h4 className="text-lg font-bold">🚀 Đồng bộ toàn bộ báo cáo sang Google Sheet</h4>
                  <p className="text-emerald-100 text-xs mt-1">
                    Cập nhật sỉ số, bảng điểm tổng quan, chi tiết từng quiz, báo cáo lớp và điểm yếu cần ôn tập.
                  </p>
                  {lastSyncedAt && (
                    <p className="text-emerald-200 text-xs mt-2 font-medium">
                      🕒 Lần đồng bộ gần nhất: {new Date(lastSyncedAt).toLocaleString('vi-VN')}
                    </p>
                  )}
                </div>

                <button
                  onClick={handleSyncAllNow}
                  disabled={sheetSyncing || !sheetUrl.trim()}
                  className="px-8 py-3.5 bg-white text-emerald-700 hover:bg-emerald-50 active:scale-95 disabled:opacity-60 rounded-xl font-bold transition-all shadow-md shrink-0 flex items-center gap-2"
                >
                  {sheetSyncing ? (
                    <>
                      <span className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></span>
                      Đang đẩy dữ liệu...
                    </>
                  ) : (
                    <>
                      <span>📊</span> Đồng bộ ngay sang Sheet
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Data Preview */}
            <div className="td-section">
              <h3 className="text-lg font-bold text-slate-800 mb-3">👁️ Xem trước dữ liệu đồng bộ (Tab: TONG_QUAN_HOC_SINH)</h3>
              <div className="td-table-wrapper">
                <table className="td-table">
                  <thead>
                    <tr>
                      <th>STT</th>
                      <th>Họ tên</th>
                      <th>Lớp</th>
                      <th>Trường</th>
                      <th>Xã/Phường</th>
                      <th>Topic đã học</th>
                      <th>Số bài Quiz</th>
                      <th>Điểm TB</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.slice(0, 10).map((s, idx) => {
                      const stats = getStudentStats(s.uid);
                      return (
                        <tr key={s.uid}>
                          <td>{idx + 1}</td>
                          <td className="font-bold text-slate-800">{s.fullName}</td>
                          <td>{s.className}</td>
                          <td>{s.school}</td>
                          <td>{s.ward}</td>
                          <td>{stats.viewedTopics}/{TOPICS.length}</td>
                          <td>{stats.quizCount}</td>
                          <td>
                            <span className={`td-score ${stats.avgScore >= 70 ? 'good' : stats.avgScore >= 50 ? 'ok' : 'low'}`}>
                              {stats.avgScore}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {students.length === 0 && (
                      <tr><td colSpan={8} className="td-empty">Chưa có dữ liệu học sinh</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <GoogleSheetGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />

      <style>{`
        .teacher-dashboard {
          min-height: 100vh;
          background: #f0f2f5;
          font-family: 'Lexend', sans-serif;
        }
        .td-loading {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }
        .td-spinner {
          width: 40px; height: 40px;
          border: 4px solid #e5e7eb;
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .td-header {
          background: linear-gradient(135deg, #059669, #10b981);
          color: white;
          padding: 1rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 4px 12px rgba(5,150,105,0.2);
        }
        .td-header-left {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .td-logo {
          font-size: 2rem;
          background: rgba(255,255,255,0.2);
          width: 48px; height: 48px;
          border-radius: 0.75rem;
          display: flex; align-items: center; justify-content: center;
        }
        .td-header h1 { margin: 0; font-size: 1.25rem; }
        .td-header p { margin: 0; opacity: 0.85; font-size: 0.85rem; }
        .td-logout-btn {
          background: rgba(255,255,255,0.15);
          border: 1px solid rgba(255,255,255,0.3);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.625rem;
          cursor: pointer;
          font-weight: 600;
          font-family: inherit;
          transition: all 0.2s;
        }
        .td-logout-btn:hover { background: rgba(255,255,255,0.25); }
        .td-nav {
          background: white;
          padding: 0.5rem 1rem;
          display: flex;
          gap: 0.25rem;
          border-bottom: 1px solid #e5e7eb;
          overflow-x: auto;
        }
        .td-nav-btn {
          padding: 0.625rem 1.25rem;
          border: none;
          background: transparent;
          border-radius: 0.5rem;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          white-space: nowrap;
          font-family: inherit;
          transition: all 0.2s;
        }
        .td-nav-btn.active { background: #059669; color: white; }
        .td-nav-btn:hover:not(.active) { background: #f1f5f9; }
        .td-content { padding: 1.5rem; max-width: 1200px; margin: 0 auto; }
        .td-stat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .td-stat-card {
          background: white;
          border-radius: 1rem;
          padding: 1.25rem;
          text-align: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
          border-left: 4px solid;
        }
        .td-stat-card.blue { border-color: #6366f1; }
        .td-stat-card.green { border-color: #10b981; }
        .td-stat-card.purple { border-color: #8b5cf6; }
        .td-stat-card.orange { border-color: #f59e0b; }
        .td-stat-number { font-size: 2rem; font-weight: 700; color: #1e293b; }
        .td-stat-label { font-size: 0.8rem; color: #94a3b8; margin-top: 0.25rem; }
        .td-section {
          background: white;
          border-radius: 1rem;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }
        .td-section h2, .td-section h3 { margin: 0 0 1rem; color: #1e293b; font-size: 1.1rem; }
        .td-table-wrapper { overflow-x: auto; }
        .td-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
        .td-table th {
          background: #f8fafc;
          padding: 0.75rem 0.5rem;
          text-align: left;
          font-weight: 600;
          color: #64748b;
          font-size: 0.8rem;
          text-transform: uppercase;
          border-bottom: 2px solid #e5e7eb;
        }
        .td-table td {
          padding: 0.625rem 0.5rem;
          border-bottom: 1px solid #f1f5f9;
          color: #374151;
        }
        .td-table tr:hover { background: #fafbfc; }
        .td-rank {
          background: #f1f5f9;
          width: 24px; height: 24px;
          display: inline-flex; align-items: center; justify-content: center;
          border-radius: 50%;
          font-size: 0.75rem;
          font-weight: 700;
          margin-right: 0.5rem;
          color: #64748b;
        }
        .td-score {
          padding: 0.125rem 0.5rem;
          border-radius: 1rem;
          font-weight: 600;
          font-size: 0.85rem;
        }
        .td-score.good { background: #ecfdf5; color: #059669; }
        .td-score.ok { background: #fffbeb; color: #d97706; }
        .td-score.low { background: #fef2f2; color: #dc2626; }
        .td-empty { text-align: center; color: #94a3b8; padding: 2rem 0 !important; }
        .td-filter {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }
        .td-filter label { font-weight: 600; color: #374151; font-size: 0.9rem; }
        .td-filter select {
          padding: 0.5rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 0.5rem;
          font-family: inherit;
          font-size: 0.9rem;
        }
        .td-count { color: #94a3b8; font-size: 0.85rem; }
        .td-name { font-weight: 600; }
        .td-username { color: #94a3b8; font-size: 0.85rem; }
        .td-date { color: #94a3b8; font-size: 0.85rem; white-space: nowrap; }
        .td-view-btn {
          background: #6366f1;
          color: white;
          border: none;
          padding: 0.375rem 0.75rem;
          border-radius: 0.375rem;
          cursor: pointer;
          font-size: 0.8rem;
          font-weight: 600;
          font-family: inherit;
        }
        .td-view-btn:hover { background: #4f46e5; }
        .td-delete-btn {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
          padding: 0.375rem 0.625rem;
          border-radius: 0.375rem;
          cursor: pointer;
          font-size: 0.8rem;
          font-weight: 600;
          font-family: inherit;
          transition: all 0.2s;
        }
        .td-delete-btn:hover { background: #fee2e2; }
        .td-delete-btn.confirm { background: #dc2626; color: white; border-color: #dc2626; }
        .td-delete-btn.confirm:hover { background: #b91c1c; }
        .td-delete-btn.cancel { background: #f1f5f9; color: #64748b; border-color: #e5e7eb; }
        .td-delete-btn.cancel:hover { background: #e2e8f0; }
        .td-back-btn {
          background: none;
          border: none;
          color: #6366f1;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.9rem;
          margin-bottom: 1rem;
          font-family: inherit;
        }
        .td-profile-card {
          background: white;
          border-radius: 1rem;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }
        .td-avatar {
          width: 56px; height: 56px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .td-profile-card h2 { margin: 0; font-size: 1.25rem; }
        .td-profile-card p { margin: 0.25rem 0 0; color: #64748b; font-size: 0.9rem; }
        .td-joined { font-size: 0.8rem !important; color: #94a3b8 !important; }
        .td-desc { color: #64748b; font-size: 0.9rem; margin-bottom: 1rem; }
        .td-desc a { color: #6366f1; }
        .td-key-form { display: flex; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
        .td-key-input {
          flex: 1;
          min-width: 250px;
          padding: 0.75rem 1rem;
          border: 2px solid #e5e7eb;
          border-radius: 0.625rem;
          font-family: 'JetBrains Mono', monospace, inherit;
          font-size: 0.9rem;
        }
        .td-key-input:focus { border-color: #059669; outline: none; box-shadow: 0 0 0 3px rgba(5,150,105,0.15); }
        .td-key-save {
          padding: 0.75rem 1.5rem;
          background: #059669;
          color: white;
          border: none;
          border-radius: 0.625rem;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
        }
        .td-key-save:disabled { opacity: 0.6; cursor: not-allowed; }
        .td-key-save:hover:not(:disabled) { background: #047857; }
        .td-alert {
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          margin-bottom: 1rem;
        }
        .td-alert.success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
        .td-alert.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .td-alert.warning { background: #fffbeb; color: #92400e; border: 1px solid #fde68a; }
        .td-current-key {
          background: #f8fafc;
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          color: #64748b;
          font-family: monospace;
        }
        .td-keypool-list {
          background: #f8fafc;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 1rem;
          margin-bottom: 1rem;
        }
        .td-keypool-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #e5e7eb;
          font-size: 0.9rem;
        }
        .td-keypool-capacity {
          color: #059669;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .td-keypool-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .td-keypool-item:last-child { border-bottom: none; }
        .td-keypool-index {
          background: #6366f1;
          color: white;
          width: 28px; height: 28px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .td-keypool-key {
          flex: 1;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.85rem;
          color: #475569;
          background: white;
          padding: 0.375rem 0.75rem;
          border-radius: 0.375rem;
          border: 1px solid #e5e7eb;
        }
        .td-keypool-remove {
          width: 28px; height: 28px;
          border-radius: 50%;
          border: 1px solid #fecaca;
          background: #fef2f2;
          color: #dc2626;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.85rem;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .td-keypool-remove:hover { background: #fee2e2; }
        .td-check-keys-btn {
          padding: 0.375rem 0.75rem;
          background: #6366f1;
          color: white;
          border: none;
          border-radius: 0.375rem;
          cursor: pointer;
          font-size: 0.8rem;
          font-weight: 600;
          font-family: inherit;
          transition: all 0.2s;
        }
        .td-check-keys-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .td-check-keys-btn:hover:not(:disabled) { background: #4f46e5; }
        .td-key-status {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.125rem 0.5rem;
          border-radius: 1rem;
          white-space: nowrap;
        }
        .td-key-status--ok { background: #ecfdf5; color: #059669; }
        .td-key-status--quota { background: #fffbeb; color: #d97706; }
        .td-key-status--invalid { background: #fef2f2; color: #dc2626; }
        .td-key-status--checking { animation: pulse 1s infinite; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        @media (max-width: 640px) {
          .td-content { padding: 1rem; }
          .td-header { padding: 0.75rem 1rem; }
          .td-header h1 { font-size: 1rem; }
          .td-stat-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
};

export default TeacherDashboard;
