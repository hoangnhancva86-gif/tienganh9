import { database } from './firebase';
import { ref, get, set, update, push, query, orderByChild, limitToLast } from 'firebase/database';

// ===== TOPIC PROGRESS =====

export const saveTopicView = async (uid: string, topicId: string, topicTitle: string): Promise<void> => {
  const topicRef = ref(database, `progress/${uid}/viewedTopics/${topicId}`);
  const snapshot = await get(topicRef);

  if (snapshot.exists()) {
    const data = snapshot.val();
    await update(topicRef, {
      lastViewedAt: Date.now(),
      viewCount: (data.viewCount || 1) + 1,
      topicTitle
    });
  } else {
    await set(topicRef, {
      topicId,
      topicTitle,
      firstViewedAt: Date.now(),
      lastViewedAt: Date.now(),
      viewCount: 1,
      timeSpentSeconds: 0
    });
  }
};

export const updateTimeSpent = async (uid: string, topicId: string, additionalSeconds: number): Promise<void> => {
  const topicRef = ref(database, `progress/${uid}/viewedTopics/${topicId}`);
  const snapshot = await get(topicRef);
  if (snapshot.exists()) {
    const current = snapshot.val().timeSpentSeconds || 0;
    await update(topicRef, { timeSpentSeconds: current + additionalSeconds });
  }
};

import { sendSingleQuizToGoogleSheet } from './googleSheetService';

// ===== QUIZ HISTORY =====

export const saveQuizResult = async (uid: string, data: {
  topicTitle: string;
  level: string;
  score: number;
  totalQuestions: number;
  errorCount: number;
}): Promise<void> => {
  const historyRef = ref(database, `quizHistory/${uid}`);
  const completedAt = Date.now();
  await push(historyRef, {
    ...data,
    completedAt
  });

  // Cập nhật tổng câu hỏi đã trả lời
  const progressRef = ref(database, `progress/${uid}`);
  const snapshot = await get(progressRef);
  const current = snapshot.exists() ? (snapshot.val().totalQuestionsAnswered || 0) : 0;
  await update(progressRef, { totalQuestionsAnswered: current + data.totalQuestions });

  // Lấy thông tin học sinh để đẩy lên Bảng vinh danh + Google Sheet
  try {
    const userSnap = await get(ref(database, `users/${uid}`));
    if (userSnap.exists()) {
      const userData = userSnap.val();

      // Bảng vinh danh theo ngày (dữ liệu công khai tối thiểu, không lộ hồ sơ học sinh)
      try {
        await push(ref(database, `honorFeed/${getVnDayKey(completedAt)}`), {
          uid,
          fullName: userData.fullName || 'Học sinh',
          className: userData.className || '',
          topicTitle: data.topicTitle,
          score: data.score,
          totalQuestions: data.totalQuestions,
          completedAt
        });
      } catch (e) {
        console.error('Honor feed error:', e);
      }

      // Tự động đẩy sang Google Sheet nếu chế độ Auto-sync được bật
      sendSingleQuizToGoogleSheet(
        { fullName: userData.fullName || 'Học sinh', className: userData.className || 'Chưa xếp lớp' },
        { topicTitle: data.topicTitle, score: data.score, totalQuestions: data.totalQuestions, errorCount: data.errorCount }
      );
    }
  } catch (e) {
    console.error('Auto sync to sheet error:', e);
  }
};

// Khóa ngày theo giờ Việt Nam (UTC+7), dạng YYYY-MM-DD
export const getVnDayKey = (timestamp: number = Date.now()): string =>
  new Date(timestamp + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const getQuizHistory = async (uid: string): Promise<any[]> => {
  const historyRef = query(
    ref(database, `quizHistory/${uid}`),
    orderByChild('completedAt'),
    limitToLast(50)
  );
  const snapshot = await get(historyRef);
  if (!snapshot.exists()) return [];

  const results: any[] = [];
  snapshot.forEach((child) => {
    results.push({ id: child.key, ...child.val() });
  });
  return results.reverse(); // Mới nhất trước
};

// ===== TOPIC ERRORS =====

export const incrementTopicError = async (uid: string, topicTitle: string): Promise<void> => {
  // Dùng base64 encode topicTitle làm key (tránh ký tự đặc biệt)
  const safeKey = btoa(encodeURIComponent(topicTitle));
  const errorRef = ref(database, `progress/${uid}/topicErrors/${safeKey}`);
  const snapshot = await get(errorRef);

  if (snapshot.exists()) {
    await update(errorRef, {
      errorCount: (snapshot.val().errorCount || 0) + 1,
      topicTitle
    });
  } else {
    await set(errorRef, { topicTitle, errorCount: 1 });
  }
};

// ===== GAME PROGRESS =====

export const saveGameStats = async (uid: string, xpEarned: number, isWin: boolean): Promise<void> => {
  const progressRef = ref(database, `progress/${uid}`);
  const snapshot = await get(progressRef);
  const data = snapshot.exists() ? snapshot.val() : {};
  const currentXP = data.gameXP || 0;
  const currentWins = data.gameWins || 0;

  await update(progressRef, {
    gameXP: currentXP + xpEarned,
    gameWins: currentWins + (isWin ? 1 : 0)
  });
};

// ===== GET STUDENT STATS =====

export const getStudentProgress = async (uid: string): Promise<{
  viewedTopicIds: string[];
  topicErrorCounts: Record<string, number>;
  totalQuestionsAnswered: number;
  viewedTopics: Record<string, any>;
  gameWins?: number;
  gameXP?: number;
}> => {
  const progressRef = ref(database, `progress/${uid}`);
  const snapshot = await get(progressRef);

  if (!snapshot.exists()) {
    return {
      viewedTopicIds: [],
      topicErrorCounts: {},
      totalQuestionsAnswered: 0,
      viewedTopics: {},
      gameWins: 0,
      gameXP: 0
    };
  }

  const data = snapshot.val();

  // Extract viewed topic IDs
  const viewedTopics = data.viewedTopics || {};
  const viewedTopicIds = Object.keys(viewedTopics);

  // Extract topic errors
  const topicErrors = data.topicErrors || {};
  const topicErrorCounts: Record<string, number> = {};
  Object.values(topicErrors).forEach((err: any) => {
    topicErrorCounts[err.topicTitle] = err.errorCount || 0;
  });

  return {
    viewedTopicIds,
    topicErrorCounts,
    totalQuestionsAnswered: data.totalQuestionsAnswered || 0,
    viewedTopics,
    gameWins: data.gameWins || 0,
    gameXP: data.gameXP || 0
  };
};

// ===== TEACHER: GET STUDENTS' DATA =====
// Đọc theo từng học sinh (Security Rules chỉ cho GV đọc học sinh của mình).

const readEach = async (root: string, uids: string[]): Promise<Record<string, any>> => {
  const result: Record<string, any> = {};
  await Promise.all(uids.map(async (uid) => {
    try {
      const snap = await get(ref(database, `${root}/${uid}`));
      if (snap.exists()) result[uid] = snap.val();
    } catch (e) {
      console.warn(`[progressService] Không đọc được ${root}/${uid}:`, e);
    }
  }));
  return result;
};

export const getAllStudentsProgress = async (uids: string[]): Promise<Record<string, any>> =>
  readEach('progress', uids);

export const getAllQuizHistory = async (uids: string[]): Promise<Record<string, any>> =>
  readEach('quizHistory', uids);
