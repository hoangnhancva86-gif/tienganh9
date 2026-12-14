import React, { useState, useEffect } from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MODELS = [
  {
    id: 'gemini-3-flash-preview',
    name: 'Gemini 3 Flash (Preview)',
    description: 'Nhanh, thông minh, phù hợp dùng mặc định.',
    isDefault: true,
  },
  {
    id: 'gemini-3-pro-preview',
    name: 'Gemini 3 Pro (Preview)',
    description: 'Mô hình mạnh mẽ nhất, thông minh nhất.',
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    description: 'Mô hình ổn định, tốc độ nhanh.',
  }
];

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const storedKey = localStorage.getItem('student_gemini_api_key') || '';
      const storedModel = localStorage.getItem('student_gemini_model') || 'gemini-3-flash-preview';
      setApiKey(storedKey);
      setSelectedModel(storedModel);
      setError('');
    }
  }, [isOpen]);

  const handleSave = () => {
    // API Key là tùy chọn — học sinh có thể dùng key pool của giáo viên
    if (apiKey.trim()) {
      localStorage.setItem('student_gemini_api_key', apiKey.trim());
    } else {
      localStorage.removeItem('student_gemini_api_key');
    }
    localStorage.setItem('student_gemini_model', selectedModel);
    
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Thiết lập AI (Tùy chọn)</h2>
            <p className="text-sm text-slate-500 mt-1">Cấu hình Model AI. Nhập API Key nếu muốn dùng key riêng.</p>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 text-slate-500 hover:bg-slate-300 hover:text-slate-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8 flex-grow custom-scrollbar">
          {/* Chọn Model */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm">1</span>
              Chọn Model AI
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {MODELS.map((model) => (
                <div 
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                    selectedModel === model.id 
                      ? 'border-indigo-600 bg-indigo-50 shadow-md shadow-indigo-100' 
                      : 'border-slate-200 hover:border-indigo-300 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className={`font-bold text-sm ${selectedModel === model.id ? 'text-indigo-800' : 'text-slate-700'}`}>
                      {model.name}
                    </h4>
                    {selectedModel === model.id && (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{model.description}</p>
                  {model.isDefault && (
                    <span className="mt-3 inline-block bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      Khuyên dùng
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Nhập API Key */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm">2</span>
              Nhập API Key
            </h3>
            
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
              <p className="font-bold mb-1 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Hướng dẫn lấy API Key miễn phí:
              </p>
              <ol className="list-decimal list-inside space-y-1 ml-1 text-amber-700">
                <li>Truy cập <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-semibold">Google AI Studio</a>.</li>
                <li>Đăng nhập bằng tài khoản Google (Gmail).</li>
                <li>Nhấn nút <strong>Create API Key</strong> và copy đoạn mã đó.</li>
                <li>Dán đoạn mã vào ô bên dưới.</li>
              </ol>
            </div>

            <div>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ví dụ: AIzaSyB..."
                className={`w-full px-4 py-3 rounded-xl border-2 ${error ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-red-200' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'} outline-none transition-all focus:ring-4`}
              />
              {error && <p className="text-red-500 text-sm mt-2 font-medium">{error}</p>}
            </div>
            
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              Key của bạn được lưu an toàn trên trình duyệt này, không chia sẻ với ai khác.
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0">
          <button
            onClick={handleSave}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
          >
            Lưu cài đặt
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
