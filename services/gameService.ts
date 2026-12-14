import { GameQuestion, TOPICS } from '../types';
import { QUIZ_BANK } from '../data/quizBank';

/**
 * Xới xáo (shuffle) một mảng bất kỳ
 */
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Lấy danh sách câu hỏi cho Game từ Quiz Bank offline (hoặc ngẫu nhiên các chủ đề)
 */
export function getGameQuestions(topicId?: string, count: number = 15): GameQuestion[] {
  let rawQuestions: { question: any; topicTitle: string }[] = [];

  if (topicId && topicId !== 'all') {
    const bank = QUIZ_BANK.find(b => b.topicId === topicId);
    const topic = TOPICS.find(t => t.id === topicId);
    const topicTitle = topic ? topic.title : 'Ngữ pháp Lớp 9';
    if (bank) {
      rawQuestions = bank.questions.map(q => ({ question: q, topicTitle }));
    }
  }

  // Nếu chọn 'all' hoặc không tìm thấy topic -> Gộp tất cả các topic
  if (rawQuestions.length === 0) {
    QUIZ_BANK.forEach(bank => {
      const topic = TOPICS.find(t => t.id === bank.topicId);
      const topicTitle = topic ? topic.title : 'Ngữ pháp Lớp 9';
      bank.questions.forEach(q => {
        rawQuestions.push({ question: q, topicTitle });
      });
    });
  }

  // Shuffle câu hỏi
  const shuffled = shuffleArray(rawQuestions);
  const selected = shuffled.slice(0, count);

  return selected.map((item, idx) => {
    const q = item.question;
    const optionKeys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
    const correctKey = q.correct_answer;
    const correctIndex = optionKeys.indexOf(correctKey as any);

    return {
      id: `game_q_${idx}_${Date.now()}`,
      question: q.question,
      options: [q.options.A, q.options.B, q.options.C, q.options.D],
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
      explanation: q.explanation,
      topicTitle: item.topicTitle
    };
  });
}
