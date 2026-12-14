import { database } from './firebase';
import { ref, get, set } from 'firebase/database';

// ========================================
// SINGLE KEY (backward compatible)
// ========================================

// Lấy Gemini API Key từ Firebase (GV đã nhập)
export const getGeminiApiKey = async (): Promise<string | null> => {
  try {
    const snapshot = await get(ref(database, 'settings/geminiApiKey'));
    if (snapshot.exists()) {
      return snapshot.val() as string;
    }
    return null;
  } catch (error) {
    console.error('Error fetching API key:', error);
    return null;
  }
};

// GV lưu Gemini API Key vào Firebase
export const saveGeminiApiKey = async (apiKey: string): Promise<void> => {
  await set(ref(database, 'settings/geminiApiKey'), apiKey);
};

// ========================================
// MULTI-KEY POOL (mới)
// ========================================

/**
 * Lấy danh sách tất cả API keys từ Firebase
 * Trả về mảng các key đã lưu
 */
export const getApiKeyPool = async (): Promise<string[]> => {
  try {
    const snapshot = await get(ref(database, 'settings/apiKeyPool'));
    if (snapshot.exists()) {
      const pool = snapshot.val();
      // Hỗ trợ cả mảng và object
      if (Array.isArray(pool)) return pool.filter(Boolean);
      if (typeof pool === 'object') return Object.values(pool).filter(Boolean) as string[];
    }
    // Fallback: lấy single key cũ
    const singleKey = await getGeminiApiKey();
    return singleKey ? [singleKey] : [];
  } catch (error) {
    console.error('Error fetching API key pool:', error);
    return [];
  }
};

/**
 * Lưu danh sách API keys vào Firebase
 * Cũng cập nhật single key với key đầu tiên (backward compatible)
 */
export const saveApiKeyPool = async (keys: string[]): Promise<void> => {
  const cleanKeys = keys.map(k => k.trim()).filter(Boolean);
  await set(ref(database, 'settings/apiKeyPool'), cleanKeys);
  // Backward compatible: giữ single key = key đầu tiên
  if (cleanKeys.length > 0) {
    await set(ref(database, 'settings/geminiApiKey'), cleanKeys[0]);
  }
};

// ========================================
// VALIDATE
// ========================================

// Validate API Key bằng endpoint nhẹ (List Models — không tốn quota)
export const validateGeminiApiKey = async (apiKey: string): Promise<boolean> => {
  try {
    // Dùng List Models endpoint — chỉ kiểm tra key hợp lệ, không tốn quota
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}&pageSize=1`
    );
    
    // 200 = key hợp lệ
    if (response.ok) return true;
    
    // 429 = key hợp lệ nhưng hết quota → vẫn chấp nhận
    if (response.status === 429) return true;
    
    // 400/401/403 = key không hợp lệ
    return false;
  } catch {
    return false;
  }
};
