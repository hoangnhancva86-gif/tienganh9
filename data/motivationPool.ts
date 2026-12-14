/**
 * Pool câu động viên offline — không cần gọi AI
 */

export const MOTIVATION_POOL: string[] = [
  "Tuyệt vời! Bạn đã hoàn thành xuất sắc. Hãy tiếp tục phát huy nhé! 🌟",
  "Giỏi lắm! Mỗi ngày đều tiến bộ, bạn thật tuyệt! 💪",
  "Chúc mừng bạn! Kiến thức của bạn ngày càng vững chắc! 🎉",
  "Số 1! Bạn đang trên đường trở thành master ngữ pháp! 🏆",
  "Bạn làm tốt lắm! Thầy/cô rất tự hào về bạn! ⭐",
  "Xuất sắc! Hãy tiếp tục cố gắng, thành công sẽ đến! 🚀",
  "Bạn thật siêng năng! Kết quả xứng đáng với công sức! 📚",
  "Tuyệt! Bạn đang tiến bộ vượt bậc. Keep going! 🔥",
  "Cố lên! Mỗi bài luyện tập là một bước gần hơn đến điểm 10! 💯",
  "Bạn làm rất tốt! Hãy thưởng cho mình một nụ cười nào! 😊",
  "Chăm chỉ ôn bài, kỳ thi sẽ nhẹ nhàng. Bạn giỏi lắm! 📝",
  "Wow! Bạn học nhanh quá! Tiếp tục duy trì nhé! ⚡",
  "Thật tự hào khi thấy bạn cố gắng! Kết quả sẽ rất tuyệt! 🌈",
  "Bạn đã chinh phục thêm một chủ điểm! Tuyệt vời! 🏔️",
  "Practice makes perfect! Bạn đang chứng minh điều đó! ✨",
  "Sự kiên trì của bạn thật đáng ngưỡng mộ! Hãy tiếp tục! 💎",
  "Bạn đã hoàn thành tốt! Nghỉ ngơi một chút rồi học tiếp nhé! ☕",
  "Mỗi ngày đều tiến bộ — bạn đang đi đúng hướng rồi! 🎯",
  "Bạn thật giỏi! Ngữ pháp sẽ không còn là trở ngại! 💪📖",
  "Chúc mừng! Bạn đã hoàn thành bài học. Hẹn gặp lại! 👋",
];

/**
 * Lấy ngẫu nhiên 1 câu động viên
 */
export function getRandomMotivation(): string {
  return MOTIVATION_POOL[Math.floor(Math.random() * MOTIVATION_POOL.length)];
}

/**
 * Pool lời khuyên học tập offline (thay cho AI recommendation)
 */
export const LEARNING_ADVICE_POOL = [
  {
    weak_point: "Cần ôn tập thêm các chủ điểm đã học",
    next_topic: "Hãy quay lại ôn các chủ điểm có nhiều lỗi sai nhất",
    advice: "Mỗi ngày dành 15-20 phút ôn bài, làm lại các bài quiz đã sai. Ghi chú các lỗi thường gặp vào sổ tay để tránh lặp lại."
  },
  {
    weak_point: "Cần luyện thêm viết câu tương đương",
    next_topic: "Luyện Sentence Transformation với ngân hàng bài tập",
    advice: "Viết câu tương đương là kỹ năng quan trọng trong đề thi. Hãy luyện mỗi ngày 5-10 câu, đặc biệt chú ý các cấu trúc chuyển đổi."
  },
  {
    weak_point: "Cần mở rộng vốn từ vựng",
    next_topic: "Học thêm Phrasal Verbs và các cấu trúc mới",
    advice: "Đọc thêm truyện ngắn tiếng Anh, xem phim có phụ đề, và ghi chú từ mới vào flashcard để ôn lại hàng ngày."
  },
  {
    weak_point: "Cần củng cố nền tảng ngữ pháp",
    next_topic: "Ôn lại các thì cơ bản (Present Perfect, Past Continuous)",
    advice: "Xem lại phần lý thuyết, làm bài tập, và đặc biệt chú ý phân biệt when/while, for/since."
  },
  {
    weak_point: "Cần cải thiện kỹ năng viết",
    next_topic: "Luyện viết với các mệnh đề quan hệ và mệnh đề trạng ngữ",
    advice: "Tập viết các câu phức bằng cách nối câu đơn. Chú ý dùng đúng dấu phẩy và liên từ."
  }
];

/**
 * Lấy lời khuyên offline dựa trên dữ liệu học tập
 */
export function getOfflineRecommendation(data: {
  viewedTopics: string[];
  errors: Record<string, number>;
  mostFrequentErrorTopic: string;
}): { weak_point: string; next_topic: string; advice: string } {
  // Nếu có lỗi sai → khuyên ôn topic lỗi nhiều nhất
  if (data.mostFrequentErrorTopic) {
    return {
      weak_point: `Bạn hay sai ở chủ điểm "${data.mostFrequentErrorTopic}"`,
      next_topic: data.mostFrequentErrorTopic,
      advice: `Hãy xem lại phần lý thuyết và làm lại quiz cho chủ điểm "${data.mostFrequentErrorTopic}". Mỗi lần sai là một cơ hội để học hỏi!`
    };
  }

  // Nếu chưa học nhiều topic → khuyên mở rộng
  if (data.viewedTopics.length < 5) {
    return {
      weak_point: "Mới bắt đầu học, cần khám phá thêm nhiều chủ điểm",
      next_topic: "Khám phá thêm các chủ điểm mới trong sidebar",
      advice: "Hãy thử học thêm các chủ điểm khác. Mục tiêu: hoàn thành ít nhất 10/17 chủ điểm để có nền tảng vững chắc!"
    };
  }

  // Default: random từ pool
  const random = LEARNING_ADVICE_POOL[Math.floor(Math.random() * LEARNING_ADVICE_POOL.length)];
  return random;
}
