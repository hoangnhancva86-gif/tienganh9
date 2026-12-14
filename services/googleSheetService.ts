import { database } from './firebase';
import { ref, get, set } from 'firebase/database';

export interface GoogleSheetSettings {
  webAppUrl: string;
  autoSync: boolean;
  lastSyncedAt?: number;
}

// Lấy thông tin cấu hình Google Sheet từ Firebase
export const getGoogleSheetSettings = async (): Promise<GoogleSheetSettings> => {
  try {
    const snapshot = await get(ref(database, 'settings/googleSheet'));
    if (snapshot.exists()) {
      return snapshot.val() as GoogleSheetSettings;
    }
    return { webAppUrl: '', autoSync: false };
  } catch (error) {
    console.error('Error getting Google Sheet settings:', error);
    return { webAppUrl: '', autoSync: false };
  }
};

// Lưu cấu hình Google Sheet vào Firebase
export const saveGoogleSheetSettings = async (settings: GoogleSheetSettings): Promise<void> => {
  await set(ref(database, 'settings/googleSheet'), settings);
};

// Kiểm tra kết nối Web App URL
export const testGoogleSheetConnection = async (url: string): Promise<boolean> => {
  if (!url || !url.startsWith('http')) return false;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ping' }),
    });
    if (response.ok) {
      const data = await response.json();
      return data.status === 'ok' || data.success === true;
    }
    return false;
  } catch (err) {
    console.error('Test connection error:', err);
    return false;
  }
};

// Đồng bộ toàn bộ dữ liệu (Sync All)
export const syncAllDataToGoogleSheet = async (
  webAppUrl: string,
  students: any[],
  progressData: Record<string, any>,
  quizData: Record<string, any>,
  topicsList: any[]
): Promise<{ success: boolean; message: string }> => {
  if (!webAppUrl) {
    return { success: false, message: 'Chưa cấu hình Google Sheet Web App URL!' };
  }

  try {
    // 1. Chuẩn bị Tab 1: Tổng quan học sinh
    const overviewRows = students.map((s, index) => {
      const p = progressData[s.uid] || {};
      const viewedCount = p.viewedTopics ? Object.keys(p.viewedTopics).length : 0;
      const totalAnswered = p.totalQuestionsAnswered || 0;

      const quizzes = quizData[s.uid] || {};
      const quizList = Object.values(quizzes) as any[];
      const quizCount = quizList.length;
      const avgScore = quizCount > 0
        ? Math.round(quizList.reduce((sum: number, q: any) => sum + ((q.score / (q.totalQuestions || 20)) * 100), 0) / quizCount)
        : 0;

      const lastActiveTs = quizList.length > 0
        ? Math.max(...quizList.map((q: any) => q.completedAt || 0))
        : s.createdAt || 0;

      const lastActiveStr = lastActiveTs > 0 ? new Date(lastActiveTs).toLocaleString('vi-VN') : '—';

      return {
        stt: index + 1,
        fullName: s.fullName,
        className: s.className,
        school: s.school || '',
        ward: s.ward || '',
        username: s.username || '',
        viewedTopics: `${viewedCount}/${topicsList.length}`,
        quizCount,
        totalAnswered,
        avgScore: `${avgScore}%`,
        lastActive: lastActiveStr
      };
    });

    // 2. Chuẩn bị Tab 2: Chi tiết Quiz
    const quizDetailRows: any[] = [];
    students.forEach((s) => {
      const quizzes = quizData[s.uid] || {};
      Object.values(quizzes).forEach((q: any) => {
        const total = q.totalQuestions || 20;
        const scorePercent = Math.round((q.score / total) * 100);
        quizDetailRows.push({
          completedAt: q.completedAt ? new Date(q.completedAt).toLocaleString('vi-VN') : '—',
          fullName: s.fullName,
          className: s.className,
          topicTitle: q.topicTitle || 'Tổng hợp',
          score: `${q.score}/${total}`,
          scorePercent: `${scorePercent}%`,
          errorCount: q.errorCount || 0
        });
      });
    });
    // Sắp xếp bài mới nhất lên trên
    quizDetailRows.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

    // 3. Chuẩn bị Tab 3: Báo cáo theo Lớp
    const classMap: Record<string, { count: number; totalQuizzes: number; totalScorePercent: number }> = {};
    students.forEach(s => {
      const cls = s.className || 'Khác';
      if (!classMap[cls]) {
        classMap[cls] = { count: 0, totalQuizzes: 0, totalScorePercent: 0 };
      }
      classMap[cls].count += 1;

      const quizzes = quizData[s.uid] || {};
      const quizList = Object.values(quizzes) as any[];
      classMap[cls].totalQuizzes += quizList.length;
      quizList.forEach((q: any) => {
        const total = q.totalQuestions || 20;
        classMap[cls].totalScorePercent += Math.round((q.score / total) * 100);
      });
    });

    const classRows = Object.entries(classMap).map(([className, data], idx) => {
      const avgScore = data.totalQuizzes > 0 ? Math.round(data.totalScorePercent / data.totalQuizzes) : 0;
      return {
        stt: idx + 1,
        className,
        studentCount: data.count,
        totalQuizzes: data.totalQuizzes,
        avgScore: `${avgScore}%`
      };
    });

    // 4. Chuẩn bị Tab 4: Phân tích điểm yếu (Chủ đề học sinh hay làm sai)
    const topicErrorMap: Record<string, number> = {};
    Object.values(progressData).forEach(p => {
      if (p.topicErrors) {
        Object.values(p.topicErrors).forEach((errObj: any) => {
          if (errObj.topicTitle) {
            topicErrorMap[errObj.topicTitle] = (topicErrorMap[errObj.topicTitle] || 0) + (errObj.errorCount || 0);
          }
        });
      }
    });

    const weakTopicRows = Object.entries(topicErrorMap)
      .map(([topicTitle, errorCount]) => ({ topicTitle, errorCount }))
      .sort((a, b) => b.errorCount - a.errorCount)
      .map((item, idx) => ({
        rank: idx + 1,
        topicTitle: item.topicTitle,
        totalErrors: item.errorCount,
        recommendation: item.errorCount > 10 ? 'Cần ôn tập gấp' : item.errorCount > 5 ? 'Cần luyện thêm' : 'Theo dõi thêm'
      }));

    const payload = {
      action: 'syncAll',
      overviewRows,
      quizDetailRows,
      classRows,
      weakTopicRows,
      timestamp: new Date().toLocaleString('vi-VN')
    };

    const response = await fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      // Cập nhật timestamp lần sync cuối
      await saveGoogleSheetSettings({
        webAppUrl,
        autoSync: true,
        lastSyncedAt: Date.now()
      });
      return { success: true, message: `✅ Đã đồng bộ thành công sang Google Sheet (${overviewRows.length} học sinh, ${quizDetailRows.length} lượt quiz)!` };
    } else {
      return { success: false, message: `Lỗi đồng bộ: HTTP ${response.status}` };
    }
  } catch (err: any) {
    console.error('Error syncing all data to Google Sheet:', err);
    return { success: false, message: `Lỗi đồng bộ: ${err.message || 'Không thể kết nối'}` };
  }
};

// Tự động đẩy 1 kết quả Quiz đơn lẻ khi học sinh hoàn thành (Auto-Sync)
export const sendSingleQuizToGoogleSheet = async (
  studentProfile: { fullName: string; className: string },
  quizResult: { topicTitle: string; score: number; totalQuestions: number; errorCount: number }
): Promise<void> => {
  try {
    const settings = await getGoogleSheetSettings();
    if (!settings.webAppUrl || !settings.autoSync) return;

    const payload = {
      action: 'appendQuiz',
      completedAt: new Date().toLocaleString('vi-VN'),
      fullName: studentProfile.fullName,
      className: studentProfile.className,
      topicTitle: quizResult.topicTitle,
      score: `${quizResult.score}/${quizResult.totalQuestions}`,
      scorePercent: `${Math.round((quizResult.score / quizResult.totalQuestions) * 100)}%`,
      errorCount: quizResult.errorCount
    };

    await fetch(settings.webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error('Auto sync single quiz error:', err);
  }
};

// Code mẫu Google Apps Script để Giáo viên sao chép vào Google Sheet
export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * GOOGLE APPS SCRIPT CHO BÁO CÁO HỌC TẬP - ENGLISH TUTOR GRADE 9
 * Hướng dẫn:
 * 1. Mở trang Google Sheet của bạn -> Chọn menu 'Tiện ích' (hoặc 'Mở rộng' / 'Extensions') -> 'Apps Script'.
 * 2. Xóa hết mã cũ trong editor, dán toàn bộ đoạn mã này vào.
 * 3. Bấm nút 'Lưu' (Save icon / Ctrl+S).
 * 4. Bấm nút 'Triển khai' (Deploy) -> 'Triển khai dưới dạng ứng dụng web' (New deployment -> Web App).
 * 5. Cấu hình:
 *    - Mô tả: Báo cáo Tiếng Anh 9
 *    - Thực thi dưới dạng: Tôi (Me)
 *    - Ai có quyền truy cập: Bất kỳ ai (Anyone)
 * 6. Bấm 'Triển khai' -> Cấp quyền (Grant permissions) -> Sao chép URL Web App.
 * 7. Dán URL Web App vào phần Cài đặt Google Sheet trên Teacher Dashboard.
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Kiểm tra Ping Test
    if (data.action === "ping") {
      return ContentService.createTextOutput(JSON.stringify({ status: "ok", message: "Kết nối thành công!" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Đồng bộ toàn bộ dữ liệu (syncAll)
    if (data.action === "syncAll") {
      updateOverviewSheet(ss, data.overviewRows);
      updateQuizDetailSheet(ss, data.quizDetailRows);
      updateClassReportSheet(ss, data.classRows);
      updateWeakTopicsSheet(ss, data.weakTopicRows);

      return ContentService.createTextOutput(JSON.stringify({ status: "ok", message: "Đã cập nhật toàn bộ báo cáo thành công!" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 3. Tự động thêm 1 bài Quiz mới (appendQuiz)
    if (data.action === "appendQuiz") {
      var sheet = getOrCreateSheet(ss, "CHI_TIET_QUIZ", ["Thời gian", "Họ và tên", "Lớp", "Chủ điểm", "Điểm số", "Tỷ lệ đúng", "Số lỗi"]);
      sheet.appendRow([
        data.completedAt,
        data.fullName,
        data.className,
        data.topicTitle,
        data.score,
        data.scorePercent,
        data.errorCount
      ]);
      return ContentService.createTextOutput(JSON.stringify({ status: "ok", message: "Đã ghi nhận bài quiz!" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Hành động không hợp lệ" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Google Apps Script Endpoint for English Tutor Grade 9 is Active!");
}

// ===== HELPER FUNCTIONS =====

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length > 0) {
      sheet.appendRow(headers);
      formatHeaderRow(sheet, headers.length);
    }
  }
  return sheet;
}

function formatHeaderRow(sheet, colCount) {
  var range = sheet.getRange(1, 1, 1, colCount);
  range.setBackground("#059669");
  range.setFontColor("#FFFFFF");
  range.setFontWeight("bold");
  range.setHorizontalAlignment("center");
  sheet.setRowHeight(1, 35);
}

function updateOverviewSheet(ss, rows) {
  var headers = ["STT", "Họ và tên", "Lớp", "Trường", "Xã/Phường", "Tài khoản", "Số Topic đã học", "Số bài Quiz", "Tổng câu trả lời", "Điểm TB (%)", "Hoạt động gần nhất"];
  var sheet = getOrCreateSheet(ss, "TONG_QUAN_HOC_SINH", headers);
  sheet.clearContents();
  sheet.appendRow(headers);
  formatHeaderRow(sheet, headers.length);

  if (rows && rows.length > 0) {
    var dataMatrix = rows.map(function(r) {
      return [r.stt, r.fullName, r.className, r.school, r.ward, r.username, r.viewedTopics, r.quizCount, r.totalAnswered, r.avgScore, r.lastActive];
    });
    sheet.getRange(2, 1, dataMatrix.length, headers.length).setValues(dataMatrix);
  }
}

function updateQuizDetailSheet(ss, rows) {
  var headers = ["Thời gian", "Họ và tên", "Lớp", "Chủ điểm Ngữ pháp", "Điểm số", "Tỷ lệ đúng (%)", "Số lỗi sai"];
  var sheet = getOrCreateSheet(ss, "CHI_TIET_QUIZ", headers);
  sheet.clearContents();
  sheet.appendRow(headers);
  formatHeaderRow(sheet, headers.length);

  if (rows && rows.length > 0) {
    var dataMatrix = rows.map(function(r) {
      return [r.completedAt, r.fullName, r.className, r.topicTitle, r.score, r.scorePercent, r.errorCount];
    });
    sheet.getRange(2, 1, dataMatrix.length, headers.length).setValues(dataMatrix);
  }
}

function updateClassReportSheet(ss, rows) {
  var headers = ["STT", "Lớp", "Sỉ số học sinh", "Tổng số bài Quiz đã làm", "Điểm trung bình lớp (%)"];
  var sheet = getOrCreateSheet(ss, "BAO_CAO_THEO_LOP", headers);
  sheet.clearContents();
  sheet.appendRow(headers);
  formatHeaderRow(sheet, headers.length);

  if (rows && rows.length > 0) {
    var dataMatrix = rows.map(function(r) {
      return [r.stt, r.className, r.studentCount, r.totalQuizzes, r.avgScore];
    });
    sheet.getRange(2, 1, dataMatrix.length, headers.length).setValues(dataMatrix);
  }
}

function updateWeakTopicsSheet(ss, rows) {
  var headers = ["Hạng", "Chủ điểm Ngữ Pháp hay làm sai", "Tổng số lỗi sai", "Khuyến nghị ôn tập"];
  var sheet = getOrCreateSheet(ss, "PHAN_TICH_DIEM_YEU", headers);
  sheet.clearContents();
  sheet.appendRow(headers);
  formatHeaderRow(sheet, headers.length);

  if (rows && rows.length > 0) {
    var dataMatrix = rows.map(function(r) {
      return [r.rank, r.topicTitle, r.totalErrors, r.recommendation];
    });
    sheet.getRange(2, 1, dataMatrix.length, headers.length).setValues(dataMatrix);
  }
}
`;
