import React, { useState } from 'react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../services/googleSheetService';

interface GoogleSheetGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleSheetGuideModal: React.FC<GoogleSheetGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
              📊
            </div>
            <div>
              <h2 className="text-xl font-bold">Hướng dẫn kết nối Google Sheets</h2>
              <p className="text-emerald-100 text-xs mt-0.5">Thiết lập tự động báo cáo học tập chỉ trong 4 bước đơn giản</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 bg-white/10 hover:bg-white/20 text-white rounded-xl flex items-center justify-center transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-sm">
          {/* Step 1 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
              1
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-base">Tạo Google Sheet mới</h3>
              <p>Mở Google Drive hoặc truy cập trực tiếp <a href="https://sheets.new" target="_blank" rel="noopener noreferrer" className="text-emerald-600 font-semibold underline hover:text-emerald-700">sheets.new</a> để tạo một trang tính mới. Đặt tên file ví dụ: <code>Báo cáo Tiếng Anh Lớp 9</code>.</p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
              2
            </div>
            <div className="space-y-3 w-full">
              <h3 className="font-bold text-slate-900 text-base">Mở Apps Script & Dán mã nguồn</h3>
              <p>Trên thanh menu của Google Sheet, chọn <strong>Tiện ích</strong> (hoặc <i>Mở rộng / Extensions</i>) ➔ chọn <strong>Apps Script</strong>. Xóa toàn bộ nội dung mặc định trong màn hình soạn thảo và dán đoạn mã bên dưới vào:</p>
              
              <div className="relative">
                <button
                  onClick={handleCopyCode}
                  className={`absolute top-3 right-3 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 ${
                    copied
                      ? 'bg-emerald-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {copied ? '✅ Đã sao chép mã!' : '📋 Sao chép mã Google Apps Script'}
                </button>
                <pre className="bg-slate-900 text-emerald-400 p-4 rounded-2xl text-xs overflow-x-auto max-h-48 font-mono leading-relaxed">
                  {GOOGLE_APPS_SCRIPT_CODE}
                </pre>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
              3
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 text-base">Triển khai dưới dạng Web App (New Deployment)</h3>
              <p>Trong giao diện Apps Script:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 pl-2">
                <li>Bấm nút <strong>Lưu (Ctrl + S)</strong>.</li>
                <li>Bấm góc trên bên phải chọn <strong>Triển khai (Deploy)</strong> ➔ <strong>Triển khai dưới dạng ứng dụng web (New deployment)</strong>.</li>
                <li>Chọn biểu tượng bánh răng ⚙️ ở mục <i>Select type</i> ➔ chọn <strong>Web app</strong>.</li>
                <li>Mục <strong>Execute as (Thực thi dưới dạng)</strong>: Chọn <code>Me (Tôi)</code>.</li>
                <li>Mục <strong>Who has access (Ai có quyền truy cập)</strong>: Chọn <code>Anyone (Bất kỳ ai)</code>.</li>
                <li>Bấm <strong>Deploy (Triển khai)</strong> ➔ Chọn <i>Grant access (Cấp quyền)</i> chọn tài khoản Google của bạn.</li>
              </ul>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-4 p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
              4
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 text-base">Sao chép URL Web App & Dán vào ứng dụng</h3>
              <p>Sau khi triển khai thành công, Google sẽ cung cấp cho bạn một đường dẫn **Web App URL** (có dạng <code>https://script.google.com/macros/s/.../exec</code>). Sao chép URL đó và dán vào ô cài đặt Google Sheets trên Teacher Dashboard!</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-md shadow-emerald-200"
          >
            Tôi đã hiểu & Hoàn thành
          </button>
        </div>
      </div>
    </div>
  );
};
