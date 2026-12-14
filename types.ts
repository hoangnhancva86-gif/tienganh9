
export interface GrammarExample {
  en: string;
  vi: string;
}

export interface GrammarExplanation {
  summary: string;
  usage: string[];
  examples: GrammarExample[];
  common_mistake: string;
  quick_tip: string;
}

export interface CorrectionResult {
  error: string;
  correct_sentence: string;
  explanation: string;
  similar_example: {
    en: string;
    vi: string;
  };
  motivation: string;
}

export interface QuizQuestion {
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correct_answer: string;
  explanation: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

export interface LearningRecommendation {
  weak_point: string;
  next_topic: string;
  advice: string;
}

export interface SentenceTransformExercise {
  original: string;
  original_vi: string;
  hint_word: string;
  partial_answer: string; // Dạng điền: "I haven't ___"
  correct_answer: string;
  grammar_point: string;
}

export interface SentenceTransformResponse {
  exercises: SentenceTransformExercise[];
}

export interface SentenceCheckResult {
  is_correct: boolean;
  student_answer: string;
  correct_answer: string;
  explanation: string;
  grammar_note: string;
  motivation: string;
}

export interface SentenceBuildingExercise {
  words: string;           // Các từ/cụm từ cho sẵn, vd: "She / not go / school / yesterday"
  correct_answer: string;  // Đáp án đúng
  correct_answer_vi: string; // Nghĩa tiếng Việt
  grammar_point: string;   // Điểm ngữ pháp
}

export interface VerbConjugationExercise {
  sentence: string;          // Câu có chỗ trống, vd: "She ___ (go) to school yesterday."
  verb: string;              // Động từ nguyên mẫu, vd: "go"
  correct_answer: string;    // Đáp án đúng, vd: "went"
  sentence_vi: string;       // Nghĩa tiếng Việt
  grammar_point: string;     // Điểm ngữ pháp
}

export interface UserStats {
  viewedTopicIds: string[];
  topicErrorCounts: Record<string, number>;
  totalQuestionsAnswered: number;
  gameWins?: number;
  gameXP?: number;
}

export type GameId = 'castle' | 'caro' | 'race';
export type GameMode = 'vs_ai' | 'local_2p';

export interface GameQuestion {
  id: string;
  question: string;
  options: string[]; // 4 options
  correctIndex: number; // 0, 1, 2, 3
  explanation: string;
  topicTitle: string;
}

export interface GameResult {
  gameId: GameId;
  winner: 'player1' | 'player2' | 'ai';
  scoreP1: number;
  scoreP2: number;
  xpEarned: number;
  timestamp: number;
}


export interface GrammarTopic {
  id: string;
  title: string;
  description: string;
}

export const TOPICS: GrammarTopic[] = [
  { id: 'question_words_to_infinitive', title: 'QUESTION WORDS BEFORE + TO INFINITIVE', description: 'Cấu trúc từ để hỏi kết hợp với động từ nguyên mẫu có "to".' },
  { id: 'phrasal_verbs', title: 'PHRASAL VERBS', description: 'Cụm động từ phổ biến trong chương trình lớp 9.' },
  { id: 'double_comparatives', title: 'DOUBLE COMPARATIVES', description: 'So sánh kép (The more..., the more...).' },
  { id: 'modal_verbs_conditional_1', title: 'MODAL VERBS IN FIRST CONDITIONAL SENTENCE', description: 'Động từ khuyết thiếu trong câu điều kiện loại 1.' },
  { id: 'past_continuous', title: 'PAST CONTINUOUS', description: 'Thì Quá khứ tiếp diễn.' },
  { id: 'wish_past_simple', title: 'WISH + PAST SIMPLE', description: 'Câu ước với thì Quá khứ đơn.' },
  { id: 'present_perfect', title: 'PRESENT PERFECT', description: 'Thì Hiện tại hoàn thành.' },
  { id: 'verbs_to_infinitive', title: 'VERBS + TO INFINITIVE', description: 'Các động từ đi kèm với động từ nguyên mẫu có "to".' },
  { id: 'verbs_v_ing', title: 'VERBS + V_ING', description: 'Các động từ đi kèm với danh động từ (V-ing).' },
  { id: 'reported_speech_yes_no', title: 'YES-NO QUESTIONS IN REPORTED SPEECH', description: 'Câu tường thuật cho câu hỏi Yes-No.' },
  { id: 'relative_pronouns', title: 'RELATIVE PRONOUNS (Đại từ quan hệ)', description: 'Đại từ quan hệ (Who, Whom, Which, That, Whose).' },
  { id: 'defining_relative_clauses', title: 'DEFINING RELATIVE CLAUSES (Mệnh đề quan hệ xác định)', description: 'Mệnh đề quan hệ xác định.' },
  { id: 'non_defining_relative_clauses', title: 'Non-defining relative clauses (Mệnh đề quan hệ không xác định)', description: 'Mệnh đề quan hệ không xác định.' },
  { id: 'suggest_advise_recommend', title: 'Suggest/ advise/ recommend + V-ing/ a clause with should', description: 'Cấu trúc gợi ý, khuyên bảo và đề nghị.' },
  { id: 'concession_clauses', title: 'Adverbial clauses of concession - Mệnh đề trạng ngữ chỉ sự nhượng bộ', description: 'Mệnh đề trạng ngữ chỉ sự nhượng bộ (Although, Though,...).' },
  { id: 'result_clauses', title: 'Adverbial clauses of results - Mệnh đề trạng ngữ chỉ kết quả', description: 'Mệnh đề trạng ngữ chỉ kết quả (So...that, Such...that).' },
  { id: 'reason_clauses', title: 'Adverbial clauses of reason - Mệnh đề trạng ngữ chỉ nguyên nhân, lý do', description: 'Mệnh đề trạng ngữ chỉ nguyên nhân (Because, As, Since).' }
];
