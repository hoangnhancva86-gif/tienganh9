/**
 * =============================================================
 * NGÂN HÀNG CÂU VIẾT LẠI TƯƠNG ĐƯƠNG
 * =============================================================
 * 
 * HƯỚNG DẪN THÊM CÂU MỚI:
 * 
 * 1. Tìm chủ điểm (topic) bạn muốn thêm câu.
 *    - Mỗi topic có topicId tương ứng với TOPICS trong types.ts
 * 
 * 2. Thêm câu mới vào mảng exercises của topic đó, theo mẫu:
 *    {
 *      original: "Câu gốc tiếng Anh",
 *      original_vi: "Nghĩa tiếng Việt",
 *      hint_word: "TỪ/CỤM GỢI Ý (viết hoa)",
 *      partial_answer: "Phần đầu câu đã cho + ___ (chế độ Dễ)",
 *      correct_answer: "Đáp án đầy đủ",
 *      grammar_point: "Điểm ngữ pháp áp dụng"
 *    }
 * 
 * 3. partial_answer: 
 *    - Chế độ DỄ: viết phần đầu câu + "___" ở chỗ HS cần điền
 *    - Chế độ KHÓ: để chuỗi rỗng ""
 * 
 * VÍ DỤ MINH HỌA (xem bên dưới)
 * =============================================================
 */

import { SentenceTransformExercise } from '../types';

export interface TopicExerciseBank {
  topicId: string;
  topicTitle: string;
  exercises: SentenceTransformExercise[];
}

export const SENTENCE_TRANSFORM_BANK: TopicExerciseBank[] = [

  // =====================================================
  // CHỦ ĐIỂM: PRESENT PERFECT
  // =====================================================
  {
    topicId: 'present_perfect',
    topicTitle: 'PRESENT PERFECT',
    exercises: [
      {
        original: "She started learning English 3 years ago.",
        original_vi: "Cô ấy bắt đầu học tiếng Anh cách đây 3 năm.",
        hint_word: "FOR",
        partial_answer: "She has ___",
        correct_answer: "She has learned English for 3 years.",
        grammar_point: "Chuyển từ Past Simple (started...ago) sang Present Perfect (has + V3 + for)"
      },
      {
        original: "He last visited his grandparents two months ago.",
        original_vi: "Lần cuối anh ấy thăm ông bà cách đây hai tháng.",
        hint_word: "HASN'T",
        partial_answer: "He hasn't ___",
        correct_answer: "He hasn't visited his grandparents for two months.",
        grammar_point: "Chuyển từ 'last...ago' sang Present Perfect phủ định (hasn't + V3 + for)"
      },
      {
        original: "I began working here in 2020.",
        original_vi: "Tôi bắt đầu làm việc ở đây năm 2020.",
        hint_word: "SINCE",
        partial_answer: "I have ___",
        correct_answer: "I have worked here since 2020.",
        grammar_point: "Chuyển từ Past Simple (began...in) sang Present Perfect (have + V3 + since)"
      },
      {
        original: "This is the first time I have eaten sushi.",
        original_vi: "Đây là lần đầu tiên tôi ăn sushi.",
        hint_word: "NEVER",
        partial_answer: "I have ___",
        correct_answer: "I have never eaten sushi before.",
        grammar_point: "Chuyển từ 'This is the first time' sang 'have never + V3 + before'"
      },
      {
        original: "When did you buy this phone?",
        original_vi: "Bạn mua điện thoại này khi nào?",
        hint_word: "HOW LONG",
        partial_answer: "How long ___",
        correct_answer: "How long have you had this phone?",
        grammar_point: "Chuyển từ 'When did...buy' sang 'How long have...had'"
      },
      {
        original: "My father started working in this company 3 years ago.",
        original_vi: "Bố tôi đã bắt đầu làm trong công ty này cách đây 3 năm.",
        hint_word: "HAS",
        partial_answer: "My father has ___",
        correct_answer: "My father has worked in this company for 3 years.",
        grammar_point: "S + started/began + V-ing/to V + time + ago → S + has/have + V3/ed + for + time"
      },
      {
        original: "I have never seen such an interesting horror film before.",
        original_vi: "Tôi chưa từng xem bộ phim kinh dị nào thú vị như thế trước đó.",
        hint_word: "FIRST TIME",
        partial_answer: "This is the first time ___",
        correct_answer: "This is the first time I have ever seen such an interesting horror film.",
        grammar_point: "S + have/has never + V3 + before → This/It is the first time + S + have/has (ever) + V3"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: WISH + PAST SIMPLE
  // =====================================================
  {
    topicId: 'wish_past_simple',
    topicTitle: 'WISH + PAST SIMPLE',
    exercises: [
      {
        original: "I don't have a computer.",
        original_vi: "Tôi không có máy tính.",
        hint_word: "WISH",
        partial_answer: "I wish ___",
        correct_answer: "I wish I had a computer.",
        grammar_point: "Câu ước: wish + Past Simple (had) để diễn tả mong muốn trái với hiện tại"
      },
      {
        original: "She can't speak French.",
        original_vi: "Cô ấy không nói được tiếng Pháp.",
        hint_word: "WISH",
        partial_answer: "She wishes ___",
        correct_answer: "She wishes she could speak French.",
        grammar_point: "Câu ước: wish + could + V (can't → could)"
      },
      {
        original: "It rains a lot here.",
        original_vi: "Ở đây mưa rất nhiều.",
        hint_word: "WISH",
        partial_answer: "I wish ___",
        correct_answer: "I wish it didn't rain a lot here.",
        grammar_point: "Câu ước: wish + didn't + V (phủ định của sự thật hiện tại)"
      },
      {
        original: "It's a pity! There isn't a supermarket in our village.",
        original_vi: "Thật là đáng tiếc! Không có cái siêu thị nào ở làng tôi.",
        hint_word: "WISH",
        partial_answer: "I wish ___",
        correct_answer: "I wish there was/were a supermarket in our village.",
        grammar_point: "Câu điều ước với Wish: It's a pity + phủ định → I wish + khẳng định (Past Simple)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: DOUBLE COMPARATIVES
  // =====================================================
  {
    topicId: 'double_comparatives',
    topicTitle: 'DOUBLE COMPARATIVES',
    exercises: [
      {
        original: "He studies hard. He gets good marks.",
        original_vi: "Anh ấy học chăm chỉ. Anh ấy được điểm tốt.",
        hint_word: "THE...THE",
        partial_answer: "The harder ___",
        correct_answer: "The harder he studies, the better marks he gets.",
        grammar_point: "So sánh kép: The + comparative + S + V, the + comparative + S + V"
      },
      {
        original: "She eats more. She becomes fatter.",
        original_vi: "Cô ấy ăn nhiều hơn. Cô ấy trở nên béo hơn.",
        hint_word: "THE MORE",
        partial_answer: "The more ___",
        correct_answer: "The more she eats, the fatter she becomes.",
        grammar_point: "So sánh kép: The more + S + V, the + comparative adj + S + V"
      },
      {
        original: "Mount Everest is the highest mountain in the world.",
        original_vi: "Núi Everest là núi cao nhất trên thế giới.",
        hint_word: "HIGHER",
        partial_answer: "No mountain ___",
        correct_answer: "No mountain in the world is higher than Mount Everest.",
        grammar_point: "So sánh nhất → So sánh hơn (No other + N + is + comparative + than...)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: CONCESSION CLAUSES (Mệnh đề nhượng bộ)
  // =====================================================
  {
    topicId: 'concession_clauses',
    topicTitle: 'Adverbial clauses of concession - Mệnh đề trạng ngữ chỉ sự nhượng bộ',
    exercises: [
      {
        original: "Although it was raining, we went out.",
        original_vi: "Mặc dù trời mưa, chúng tôi vẫn ra ngoài.",
        hint_word: "IN SPITE OF",
        partial_answer: "In spite of ___",
        correct_answer: "In spite of the rain, we went out.",
        grammar_point: "Chuyển Although + S + V → In spite of + N/V-ing"
      },
      {
        original: "Even though she was tired, she kept working.",
        original_vi: "Mặc dù cô ấy mệt, cô ấy vẫn tiếp tục làm việc.",
        hint_word: "DESPITE",
        partial_answer: "Despite ___",
        correct_answer: "Despite being tired, she kept working.",
        grammar_point: "Chuyển Even though + S + V → Despite + V-ing"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: RESULT CLAUSES (Mệnh đề kết quả)
  // =====================================================
  {
    topicId: 'result_clauses',
    topicTitle: 'Adverbial clauses of results - Mệnh đề trạng ngữ chỉ kết quả',
    exercises: [
      {
        original: "The test was very difficult. Many students failed.",
        original_vi: "Bài kiểm tra rất khó. Nhiều học sinh trượt.",
        hint_word: "SO...THAT",
        partial_answer: "The test was so ___",
        correct_answer: "The test was so difficult that many students failed.",
        grammar_point: "So + adj + that + S + V (kết quả)"
      },
      {
        original: "It was such a good movie that we watched it twice.",
        original_vi: "Đó là một bộ phim hay đến nỗi chúng tôi xem hai lần.",
        hint_word: "SO",
        partial_answer: "The movie was ___",
        correct_answer: "The movie was so good that we watched it twice.",
        grammar_point: "Chuyển Such + a/an + adj + N + that → So + adj + that"
      },
      {
        original: "The question is so difficult that he can't answer it.",
        original_vi: "Câu hỏi quá khó đến nỗi anh ấy không thể trả lời.",
        hint_word: "SUCH",
        partial_answer: "It's such ___",
        correct_answer: "It's such a difficult question that he can't answer it.",
        grammar_point: "So + adj + that → Such (a/an) + adj + N + that"
      },
      {
        original: "The movie was so boring that I fell asleep.",
        original_vi: "Bộ phim quá chán đến nỗi tôi buồn ngủ.",
        hint_word: "TOO",
        partial_answer: "The movie was too ___",
        correct_answer: "The movie was too boring for me to stay awake.",
        grammar_point: "S + be + so + adj + that + S + V → S + be + too + adj + (for O) + to-V"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: YES-NO QUESTIONS IN REPORTED SPEECH
  // =====================================================
  {
    topicId: 'reported_speech_yes_no',
    topicTitle: 'YES-NO QUESTIONS IN REPORTED SPEECH',
    exercises: [
      {
        original: "\"Do you like pop music?\" she asked.",
        original_vi: "\"Bạn có thích nhạc pop không?\" cô ấy hỏi.",
        hint_word: "SHE ASKED",
        partial_answer: "She asked if ___",
        correct_answer: "She asked if I liked pop music.",
        grammar_point: "Reported speech: Yes/No questions → S + asked + if/whether + S + V(lùi thì)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: MODAL VERBS IN FIRST CONDITIONAL SENTENCE
  // =====================================================
  {
    topicId: 'modal_verbs_conditional_1',
    topicTitle: 'MODAL VERBS IN FIRST CONDITIONAL SENTENCE',
    exercises: [
      {
        original: "If my younger sister doesn't tell us her problem, we can't help her.",
        original_vi: "Nếu em gái tôi không kể cho chúng tôi vấn đề của cô ấy, chúng tôi không thể giúp đỡ.",
        hint_word: "UNLESS",
        partial_answer: "Unless my younger sister ___",
        correct_answer: "Unless my younger sister tells us her problem, we can't help her.",
        grammar_point: "If + S + don't/doesn't + V → Unless + S + V (bỏ phủ định)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: PAST CONTINUOUS
  // =====================================================
  {
    topicId: 'past_continuous',
    topicTitle: 'PAST CONTINUOUS',
    exercises: [
      {
        original: "My mother was cooking dinner when the strange man came.",
        original_vi: "Mẹ tôi đang nấu bữa tối khi người đàn ông lạ đến.",
        hint_word: "WHILE",
        partial_answer: "While ___",
        correct_answer: "While my mother was cooking dinner, the strange man came.",
        grammar_point: "While + S1 + was/were + V-ing, S2 + V2 (quá khứ đơn)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: SUGGEST / ADVISE / RECOMMEND
  // =====================================================
  {
    topicId: 'suggest_advise_recommend',
    topicTitle: 'Suggest/ advise/ recommend + V-ing/ a clause with should',
    exercises: [
      {
        original: "Why don't we go for a walk in the park after dinner?",
        original_vi: "Tại sao chúng ta không đi bộ sau bữa tối?",
        hint_word: "SUGGEST THAT",
        partial_answer: "I suggest that ___",
        correct_answer: "I suggest that we (should) go for a walk in the park after dinner.",
        grammar_point: "suggest + that + S + (should) + V-bare (nguyên mẫu)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: RELATIVE PRONOUNS (Đại từ quan hệ)
  // =====================================================
  {
    topicId: 'relative_pronouns',
    topicTitle: 'RELATIVE PRONOUNS (Đại từ quan hệ)',
    exercises: [
      {
        original: "The woman is a famous artist. Her paintings are displayed in the museum.",
        original_vi: "Người phụ nữ là một họa sĩ nổi tiếng. Tranh của cô ấy được triển lãm trong bảo tàng.",
        hint_word: "WHOSE",
        partial_answer: "The woman whose ___",
        correct_answer: "The woman whose paintings are displayed in the museum is a famous artist.",
        grammar_point: "Nối 2 câu bằng đại từ quan hệ WHOSE (thay cho her/his/their + N)"
      },
    ]
  },

  // =====================================================
  // CHỦ ĐIỂM: REASON CLAUSES (Mệnh đề nguyên nhân)
  // =====================================================
  {
    topicId: 'reason_clauses',
    topicTitle: 'Adverbial clauses of reason - Mệnh đề trạng ngữ chỉ nguyên nhân, lý do',
    exercises: [
      {
        original: "He missed the bus because he got up late.",
        original_vi: "Anh ấy lỡ chuyến xe buýt bởi vì anh ấy ngủ dậy muộn.",
        hint_word: "BECAUSE OF",
        partial_answer: "Because of ___",
        correct_answer: "Because of getting up late, he missed the bus.",
        grammar_point: "Because + S + V (mệnh đề) → Because of + N/V-ing (cụm danh từ)"
      },
    ]
  },

  // =====================================================
  // THÊM CHỦ ĐIỂM MỚI THEO MẪU DƯỚI ĐÂY:
  // =====================================================
  // {
  //   topicId: 'id_cua_chu_diem',       // phải khớp với TOPICS trong types.ts
  //   topicTitle: 'TÊN CHỦ ĐIỂM',
  //   exercises: [
  //     {
  //       original: "Câu gốc",
  //       original_vi: "Nghĩa tiếng Việt",
  //       hint_word: "TỪ GỢI Ý",
  //       partial_answer: "Phần đã cho ___",
  //       correct_answer: "Đáp án đầy đủ",
  //       grammar_point: "Điểm ngữ pháp"
  //     },
  //   ]
  // },
];

/**
 * Lấy bài tập từ ngân hàng theo topicId
 * Trả về mảng exercises đã xáo trộn ngẫu nhiên, tối đa `count` câu
 */
export function getExercisesFromBank(
  topicId: string,
  count: number = 10
): SentenceTransformExercise[] | null {
  const bank = SENTENCE_TRANSFORM_BANK.find(b => b.topicId === topicId);
  if (!bank || bank.exercises.length === 0) return null;

  // Xáo trộn ngẫu nhiên
  const shuffled = [...bank.exercises].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Kiểm tra chủ điểm nào có bài tập trong ngân hàng
 */
export function getAvailableTopicIds(): string[] {
  return SENTENCE_TRANSFORM_BANK
    .filter(b => b.exercises.length > 0)
    .map(b => b.topicId);
}

/**
 * Đếm số câu trong ngân hàng cho 1 chủ điểm
 */
export function countExercisesForTopic(topicId: string): number {
  const bank = SENTENCE_TRANSFORM_BANK.find(b => b.topicId === topicId);
  return bank?.exercises.length ?? 0;
}
