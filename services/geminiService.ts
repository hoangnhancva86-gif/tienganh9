
import { GoogleGenAI, Type } from "@google/genai";
import { GrammarExplanation, CorrectionResult, QuizResponse, LearningRecommendation, SentenceTransformResponse, SentenceCheckResult, TOPICS } from "../types";
import { getApiKeyPool } from "./settingsService";
import { getOfflineQuiz } from "../data/quizBank";
import { getRandomMotivation, getOfflineRecommendation } from "../data/motivationPool";

const SYSTEM_INSTRUCTION = `Bạn là gia sư tiếng Anh cho học sinh lớp 9 Việt Nam, tự học tại nhà. 
Nội dung phải đúng chương trình lớp 9 Global Success (bộ sách Kết nối tri thức).
Giọng điệu thân thiện, dễ hiểu, khích lệ học sinh. 

QUAN TRỌNG:
- Chỉ trả về JSON hợp lệ.
- Không thêm text bên ngoài JSON.
- Không dùng markdown.
- Không thêm ghi chú.`;

// Model fallback chain theo LỆNH.md
const MODEL_CHAIN = ['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash-lite'];

// ========================================
// MULTI-KEY POOL ROTATION
// ========================================

// Cache pool keys + trạng thái quota
let cachedKeyPool: string[] = [];
let cachedKeyPoolTimestamp: number = 0;
const KEY_POOL_REFRESH_INTERVAL = 5 * 60 * 1000; // Tự refresh pool mỗi 5 phút

// Phân biệt RPM (rate limit tạm) vs RPD (daily quota hết)
let rateLimitedKeys: Map<string, number> = new Map(); // key → timestamp bị rate-limit
let dailyExhaustedKeys: Map<string, number> = new Map(); // key → timestamp hết quota ngày
const RPM_COOLDOWN = 15 * 1000;           // 15 giây cho rate-limit tạm (RPM)
const RPD_COOLDOWN = 30 * 60 * 1000;      // 30 phút cho daily quota (RPD) — giảm từ 4h

/**
 * Load key pool từ Firebase, có cache tạm 5 phút
 */
const loadKeyPool = async (forceRefresh = false): Promise<string[]> => {
  const now = Date.now();
  if (!forceRefresh && cachedKeyPool.length > 0 && (now - cachedKeyPoolTimestamp) < KEY_POOL_REFRESH_INTERVAL) {
    return cachedKeyPool;
  }

  cachedKeyPool = await getApiKeyPool();
  cachedKeyPoolTimestamp = now;
  return cachedKeyPool;
};

/**
 * Lấy danh sách key khả dụng (bỏ qua key đã hết quota)
 */
const getAvailableKeys = async (): Promise<string[]> => {
  let pool: string[] = [];

  // 1. Ưu tiên lấy key từ localStorage (User nhập)
  try {
    const localKey = localStorage.getItem('student_gemini_api_key');
    if (localKey && localKey.trim()) {
      pool.push(localKey.trim());
    }
  } catch (e) {
    console.warn("Lỗi đọc localStorage:", e);
  }

  // 2. Nếu không có key cá nhân, lấy từ Firebase Pool
  if (pool.length === 0) {
    pool = await loadKeyPool();
  }

  if (pool.length === 0) {
    throw new Error('Chưa có API Key. Vui lòng nhập API Key trong phần Cài đặt.');
  }

  const now = Date.now();

  const available = pool.filter(key => {
    // Kiểm tra rate-limit tạm (RPM) → cooldown 60s
    const rateLimitedAt = rateLimitedKeys.get(key);
    if (rateLimitedAt && (now - rateLimitedAt) < RPM_COOLDOWN) return false;
    if (rateLimitedAt) rateLimitedKeys.delete(key);

    // Kiểm tra daily quota (RPD) → cooldown 4h
    const exhaustedAt = dailyExhaustedKeys.get(key);
    if (exhaustedAt && (now - exhaustedAt) < RPD_COOLDOWN) return false;
    if (exhaustedAt) dailyExhaustedKeys.delete(key);

    return true;
  });

  // Nếu tất cả key hết → force refresh pool từ Firebase (GV có thể đã thêm key mới)
  if (available.length === 0) {
    console.log('🔄 Tất cả key exhausted, đang tải lại pool từ Firebase...');
    const freshPool = await loadKeyPool(true);
    // Reset các key cũ đã quá cooldown
    const now2 = Date.now();
    for (const [key, ts] of dailyExhaustedKeys.entries()) {
      if ((now2 - ts) >= RPD_COOLDOWN) dailyExhaustedKeys.delete(key);
    }
    for (const [key, ts] of rateLimitedKeys.entries()) {
      if ((now2 - ts) >= RPM_COOLDOWN) rateLimitedKeys.delete(key);
    }
    // Lọc lại với pool mới
    const freshAvailable = freshPool.filter(key => {
      return !rateLimitedKeys.has(key) && !dailyExhaustedKeys.has(key);
    });
    // Nếu VẪN không có key nào → reset all blacklists, cho thử lại tất cả
    if (freshAvailable.length === 0) {
      console.log('⚠️ Tất cả key bị blacklist, reset và thử lại...');
      rateLimitedKeys.clear();
      dailyExhaustedKeys.clear();
      return pool; // Trả về pool ban đầu để thử lại
    }
    return freshAvailable;
  }

  return available;
};

/**
 * Đánh dấu key bị rate-limit tạm (RPM) — thử lại sau 60s
 */
const markKeyRateLimited = (key: string) => {
  rateLimitedKeys.set(key, Date.now());
  console.warn(`⏱ Key ${key.substring(0, 8)}... bị rate-limit (RPM), thử lại sau 60s.`);
};

/**
 * Đánh dấu key hết quota ngày (RPD) — thử lại sau 4h
 */
const markKeyDailyExhausted = (key: string) => {
  dailyExhaustedKeys.set(key, Date.now());
  console.warn(`🔑 Key ${key.substring(0, 8)}... hết quota ngày (RPD), chuyển sang key khác.`);
};

// Reset cache khi key thay đổi
export const clearApiKeyCache = () => {
  cachedKeyPool = [];
  cachedKeyPoolTimestamp = 0;
  rateLimitedKeys.clear();
  dailyExhaustedKeys.clear();
};

/**
 * Kiểm tra lỗi có phải quota/rate limit không
 */
const isQuotaError = (err: any): boolean => {
  const msg = err?.message || err?.toString() || '';
  return err?.status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');
};

/**
 * Phân biệt rate-limit tạm (RPM) vs daily quota (RPD)
 * Chỉ coi là RPD nếu message rõ ràng chứa 'daily' hoặc 'per day'
 * Mặc định coi là RPM (rate limit tạm) để không blacklist key quá lâu
 */
const isDailyQuotaError = (err: any): boolean => {
  const msg = (err?.message || err?.toString() || '').toLowerCase();
  // Chỉ daily quota nếu message rõ ràng nói "daily" hoặc "per day"
  return msg.includes('daily') || msg.includes('per day') || msg.includes('per_day');
};

/**
 * Gọi AI với KEY ROTATION + MODEL FALLBACK
 * Thử từng key × từng model cho đến khi thành công
 */
const callWithFallback = async (config: any): Promise<any> => {
  const availableKeys = await getAvailableKeys();

  if (availableKeys.length === 0) {
    throw new Error('⏳ Tất cả API Key đã hết lượt dùng hôm nay. Vui lòng thử lại sau 1 giờ hoặc liên hệ giáo viên thêm key mới.');
  }

  let lastError: any = null;

  // Lấy model người dùng đã chọn
  let selectedModel = 'gemini-3-flash-preview';
  try {
    selectedModel = localStorage.getItem('student_gemini_model') || 'gemini-3-flash-preview';
  } catch (e) {
    console.warn("Lỗi đọc model từ localStorage");
  }

  // Tạo chuỗi fallback: Bắt đầu bằng model được chọn, sau đó là các model còn lại trong chain
  const baseChain = ['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'];
  const filteredChain = baseChain.filter(m => m !== selectedModel);
  const currentModelChain = [selectedModel, ...filteredChain];

  // Thử từng key
  for (const apiKey of availableKeys) {
    const ai = new GoogleGenAI({ apiKey });
    let keyFailed = false;

    // Thử từng model với key hiện tại
    for (const model of currentModelChain) {
      try {
        const response = await ai.models.generateContent({
          ...config,
          model
        });
        return response;
      } catch (err: any) {
        lastError = err;
        console.warn(`Key ${apiKey.substring(0, 8)}... + Model ${model} failed:`, err.message?.substring(0, 100));

        // Lỗi API key không hợp lệ → bỏ key này, thử key khác
        if (err.message?.includes('API key') || err.status === 403 || err.status === 401) {
          markKeyDailyExhausted(apiKey);
          keyFailed = true;
          break;
        }

        // Lỗi quota → phân biệt RPM vs RPD
        if (isQuotaError(err)) {
          if (isDailyQuotaError(err)) {
            markKeyDailyExhausted(apiKey); // Hết quota ngày → cooldown 4h
          } else {
            markKeyRateLimited(apiKey);     // Rate-limit tạm → cooldown 60s
          }
          keyFailed = true;
          break;
        }
      }
    }

    // Nếu key bị fail do quota/auth → thử key tiếp theo
    if (keyFailed) continue;
  }

  // Tất cả key+model đều thất bại → thông báo thân thiện
  const errorMsg = lastError?.message || lastError?.toString() || '';

  if (isQuotaError(lastError)) {
    const totalKeys = cachedKeyPool.length;
    throw new Error(`⏳ Tất cả ${totalKeys} API Key đã hết lượt dùng miễn phí hôm nay. Vui lòng thử lại sau 1 giờ hoặc liên hệ giáo viên để thêm key.`);
  }

  if (errorMsg.includes('fetch') || errorMsg.includes('network') || errorMsg.includes('Failed to fetch')) {
    throw new Error('🌐 Không thể kết nối đến máy chủ AI. Vui lòng kiểm tra kết nối Internet và thử lại.');
  }

  throw new Error('😔 Có lỗi xảy ra khi xử lý yêu cầu. Vui lòng thử lại sau ít phút.');
};

export const getGrammarExplanation = async (topicTitle: string): Promise<GrammarExplanation> => {
  // ========================================
  // CACHE: Kiểm tra bài giảng đã có trong Firebase chưa
  // ========================================
  const { ref, get: fbGet, set: fbSet } = await import('firebase/database');
  const { database } = await import('./firebase');

  const cacheKey = topicTitle.replace(/[.#$[\]]/g, '_').toLowerCase();

  try {
    const cached = await fbGet(ref(database, `cache/grammar/${cacheKey}`));
    if (cached.exists()) {
      console.log(`📚 Cache hit: ${topicTitle}`);
      return cached.val() as GrammarExplanation;
    }
  } catch (e) {
    console.warn('Cache read failed, calling AI:', e);
  }

  // ========================================
  // Không có cache → Gọi AI
  // ========================================
  const response = await callWithFallback({
    contents: `Giải thích chủ điểm ngữ pháp: ${topicTitle}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          usage: { type: Type.ARRAY, items: { type: Type.STRING } },
          examples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                vi: { type: Type.STRING }
              },
              required: ["en", "vi"]
            }
          },
          common_mistake: { type: Type.STRING },
          quick_tip: { type: Type.STRING }
        },
        required: ["summary", "usage", "examples", "common_mistake", "quick_tip"]
      }
    }
  });

  try {
    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr) as GrammarExplanation;

    // ========================================
    // Lưu cache vào Firebase (không chặn response)
    // ========================================
    fbSet(ref(database, `cache/grammar/${cacheKey}`), result)
      .then(() => console.log(`💾 Cached: ${topicTitle}`))
      .catch(e => console.warn('Cache write failed:', e));

    return result;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Không thể tải bài học. Vui lòng thử lại sau.");
  }
};

export const correctSentence = async (userInput: string): Promise<CorrectionResult> => {
  const prompt = `Sửa câu tiếng Anh của học sinh lớp 9.

Câu học sinh:
"${userInput}"

QUY TẮC:
- Chỉ nêu 1 lỗi chính
- Không dùng từ tiêu cực
- Luôn có câu động viên`;

  const response = await callWithFallback({
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          error: { type: Type.STRING, description: "Lỗi chính trong câu." },
          correct_sentence: { type: Type.STRING, description: "Câu đã được sửa đúng." },
          explanation: { type: Type.STRING, description: "Giải thích thân thiện." },
          similar_example: {
            type: Type.OBJECT,
            properties: {
              en: { type: Type.STRING },
              vi: { type: Type.STRING }
            },
            required: ["en", "vi"]
          },
          motivation: { type: Type.STRING, description: "Câu động viên học sinh." }
        },
        required: ["error", "correct_sentence", "explanation", "similar_example", "motivation"]
      }
    }
  });

  try {
    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as CorrectionResult;
  } catch (error) {
    console.error("Failed to parse correction response:", error);
    throw new Error("Không thể kiểm tra câu này. Vui lòng thử lại.");
  }
};

export const generateQuiz = async (topicTitle: string, level: string = "Trung bình"): Promise<QuizResponse> => {
  // ========================================
  // CACHE: Kiểm tra quiz đã có trong Firebase chưa
  // Cache tối đa 5 bộ quiz mỗi topic, xoay vòng
  // ========================================
  const { ref, get: fbGet, set: fbSet } = await import('firebase/database');
  const { database } = await import('./firebase');

  const cacheKey = topicTitle.replace(/[.#$[\]]/g, '_').toLowerCase();
  const MAX_QUIZ_SETS = 5;

  try {
    const cached = await fbGet(ref(database, `cache/quiz/${cacheKey}`));
    if (cached.exists()) {
      const quizSets = cached.val() as QuizResponse[];
      if (Array.isArray(quizSets) && quizSets.length > 0) {
        // Chọn ngẫu nhiên 1 bộ quiz
        const randomIndex = Math.floor(Math.random() * quizSets.length);
        console.log(`📚 Quiz cache hit: ${topicTitle} (bộ ${randomIndex + 1}/${quizSets.length})`);

        // Nếu đã đủ 5 bộ → dùng cache, không gọi AI
        if (quizSets.length >= MAX_QUIZ_SETS) {
          return quizSets[randomIndex];
        }
      }
    }
  } catch (e) {
    console.warn('Quiz cache read failed:', e);
  }

  // ========================================
  // Gọi AI tạo quiz mới — nếu thất bại → fallback offline
  // ========================================
  try {
    const prompt = `Tạo 20 câu trắc nghiệm ngữ pháp tiếng Anh lớp 9 cho chủ điểm sau: \nChủ điểm: ${topicTitle}\nMức độ: ${level}`;

    const response = await callWithFallback({
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.OBJECT,
                    properties: {
                      A: { type: Type.STRING },
                      B: { type: Type.STRING },
                      C: { type: Type.STRING },
                      D: { type: Type.STRING }
                    },
                    required: ["A", "B", "C", "D"]
                  },
                  correct_answer: { type: Type.STRING, description: "Key A, B, C, or D" },
                  explanation: { type: Type.STRING, description: "Giải thích tại sao chọn đáp án đó." }
                },
                required: ["question", "options", "correct_answer", "explanation"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const jsonStr = response.text.trim();
    const result = JSON.parse(jsonStr) as QuizResponse;

    // Lưu quiz vào cache (thêm vào mảng, tối đa 5 bộ)
    (async () => {
      try {
        const existing = await fbGet(ref(database, `cache/quiz/${cacheKey}`));
        let quizSets: QuizResponse[] = [];
        if (existing.exists() && Array.isArray(existing.val())) {
          quizSets = existing.val();
        }
        if (quizSets.length < MAX_QUIZ_SETS) {
          quizSets.push(result);
          await fbSet(ref(database, `cache/quiz/${cacheKey}`), quizSets);
          console.log(`💾 Quiz cached: ${topicTitle} (${quizSets.length}/${MAX_QUIZ_SETS})`);
        }
      } catch (e) {
        console.warn('Quiz cache write failed:', e);
      }
    })();

    return result;
  } catch (aiError: any) {
    // ========================================
    // FALLBACK: Dùng ngân hàng quiz offline
    // ========================================
    console.warn('⚡ AI quiz failed, falling back to offline bank:', aiError.message?.substring(0, 80));
    const topic = TOPICS.find(t => t.title === topicTitle);
    if (topic) {
      const offlineQuestions = getOfflineQuiz(topic.id, 20);
      if (offlineQuestions && offlineQuestions.length > 0) {
        console.log(`📖 Offline quiz loaded: ${topicTitle} (${offlineQuestions.length} câu)`);
        return { questions: offlineQuestions };
      }
    }
    // Nếu không có offline quiz cho topic này → ném lỗi gốc
    throw aiError;
  }
};

export const getLearningRecommendation = async (data: { viewedTopics: string[], errors: Record<string, number>, mostFrequentErrorTopic: string }): Promise<LearningRecommendation> => {
  // Dùng offline recommendation — không cần gọi AI
  return getOfflineRecommendation(data);
};

export const getCompletionMotivation = async (): Promise<string> => {
  // Dùng offline pool — không cần gọi AI cho câu động viên
  return getRandomMotivation();
};

// ===== SENTENCE TRANSFORMATION =====

export const generateSentenceTransform = async (topicTitle: string, mode: 'easy' | 'hard'): Promise<SentenceTransformResponse> => {
  // ========================================
  // CACHE: Kiểm tra bài tập đã có trong Firebase chưa
  // Cache tối đa 3 bộ mỗi topic + mode, xoay vòng
  // ========================================
  const { ref, get: fbGet, set: fbSet } = await import('firebase/database');
  const { database } = await import('./firebase');

  const cacheKey = `${topicTitle.replace(/[.#$[\]]/g, '_').toLowerCase()}_${mode}`;
  const MAX_TRANSFORM_SETS = 3;

  try {
    const cached = await fbGet(ref(database, `cache/sentenceTransform/${cacheKey}`));
    if (cached.exists()) {
      const sets = cached.val() as SentenceTransformResponse[];
      if (Array.isArray(sets) && sets.length > 0) {
        const randomIndex = Math.floor(Math.random() * sets.length);
        console.log(`📚 SentenceTransform cache hit: ${topicTitle}/${mode} (bộ ${randomIndex + 1}/${sets.length})`);

        // Đã đủ 3 bộ → dùng cache, không gọi AI
        if (sets.length >= MAX_TRANSFORM_SETS) {
          return sets[randomIndex];
        }
      }
    }
  } catch (e) {
    console.warn('SentenceTransform cache read failed:', e);
  }

  // ========================================
  // Gọi AI tạo bài mới
  // ========================================
  const modeDesc = mode === 'easy'
    ? 'Dạng ĐIỀN VÀO CHỖ TRỐNG: Cho câu gốc và câu viết lại đã có 1 phần, HS điền phần còn thiếu. Trường partial_answer phải chứa phần đầu câu + "___" ở chỗ cần điền.'
    : 'Dạng VIẾT LẠI HOÀN TOÀN: Cho câu gốc và từ gợi ý (hint_word), HS phải viết lại toàn bộ câu mới. Trường partial_answer để trống.';

  const prompt = `Tạo 10 câu bài tập viết câu tương đương (sentence transformation) cho chủ điểm: ${topicTitle}
Mức độ: ${mode === 'easy' ? 'Dễ' : 'Khó'}
${modeDesc}

QUY TẮC:
- Câu gốc phải đúng ngữ pháp, phù hợp lớp 9 Việt Nam.
- Mỗi câu phải liên quan trực tiếp đến chủ điểm ${topicTitle}.
- Dịch nghĩa câu gốc sang tiếng Việt (original_vi).
- hint_word là từ/cụm từ gợi ý bắt buộc phải có trong câu trả lời.
- correct_answer là đáp án đầy đủ, hoàn chỉnh.
- grammar_point là điểm ngữ pháp cần áp dụng.`;

  const response = await callWithFallback({
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING, description: "Câu gốc tiếng Anh" },
                original_vi: { type: Type.STRING, description: "Nghĩa tiếng Việt của câu gốc" },
                hint_word: { type: Type.STRING, description: "Từ/cụm gợi ý" },
                partial_answer: { type: Type.STRING, description: "Phần câu đã cho (dạng dễ) hoặc rỗng (dạng khó)" },
                correct_answer: { type: Type.STRING, description: "Đáp án đầy đủ" },
                grammar_point: { type: Type.STRING, description: "Điểm ngữ pháp" }
              },
              required: ["original", "original_vi", "hint_word", "partial_answer", "correct_answer", "grammar_point"]
            }
          }
        },
        required: ["exercises"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text.trim()) as SentenceTransformResponse;

    // Lưu cache vào Firebase (thêm vào mảng, tối đa 3 bộ)
    (async () => {
      try {
        const existing = await fbGet(ref(database, `cache/sentenceTransform/${cacheKey}`));
        let sets: SentenceTransformResponse[] = [];
        if (existing.exists() && Array.isArray(existing.val())) {
          sets = existing.val();
        }
        if (sets.length < MAX_TRANSFORM_SETS) {
          sets.push(result);
          await fbSet(ref(database, `cache/sentenceTransform/${cacheKey}`), sets);
          console.log(`💾 SentenceTransform cached: ${topicTitle}/${mode} (${sets.length}/${MAX_TRANSFORM_SETS})`);
        }
      } catch (e) {
        console.warn('SentenceTransform cache write failed:', e);
      }
    })();

    return result;
  } catch {
    throw new Error("Không thể tạo bài tập. Vui lòng thử lại.");
  }
};

export const checkSentenceAnswer = async (original: string, studentAnswer: string, correctAnswer: string, grammarPoint: string): Promise<SentenceCheckResult> => {
  const prompt = `Chấm bài viết câu tương đương của học sinh lớp 9.

Câu gốc: "${original}"
Đáp án đúng: "${correctAnswer}"
Câu HS viết: "${studentAnswer}"
Điểm ngữ pháp: ${grammarPoint}

QUY TẮC CHẤM:
- Nếu HS viết đúng nghĩa và đúng ngữ pháp (dù khác đáp án mẫu): vẫn chấp nhận is_correct = true.
- Giải thích ngắn gọn, thân thiện.
- Luôn có câu động viên.`;

  const response = await callWithFallback({
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          is_correct: { type: Type.BOOLEAN },
          student_answer: { type: Type.STRING },
          correct_answer: { type: Type.STRING },
          explanation: { type: Type.STRING },
          grammar_note: { type: Type.STRING, description: "Ghi chú ngữ pháp ngắn" },
          motivation: { type: Type.STRING, description: "Câu động viên" }
        },
        required: ["is_correct", "student_answer", "correct_answer", "explanation", "grammar_note", "motivation"]
      }
    }
  });

  try {
    return JSON.parse(response.text.trim()) as SentenceCheckResult;
  } catch {
    throw new Error("Không thể chấm bài. Vui lòng thử lại.");
  }
};
