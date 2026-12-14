/**
 * =============================================================
 * NGÂN HÀNG CÂU HỎI TRẮC NGHIỆM OFFLINE
 * =============================================================
 * 
 * Mỗi chủ điểm có 20 câu hỏi, đủ cho 1 bài quiz hoàn chỉnh.
 * Khi AI hết quota, hệ thống tự động dùng ngân hàng này.
 * 
 * Cấu trúc mỗi câu:
 * {
 *   question: "Đề bài",
 *   options: { A, B, C, D },
 *   correct_answer: "A" | "B" | "C" | "D",
 *   explanation: "Giải thích tiếng Việt"
 * }
 * =============================================================
 */

import { QuizQuestion } from '../types';

export interface TopicQuizBank {
  topicId: string;
  questions: QuizQuestion[];
}

export const QUIZ_BANK: TopicQuizBank[] = [

  // =====================================================
  // 1. QUESTION WORDS BEFORE + TO INFINITIVE
  // =====================================================
  {
    topicId: 'question_words_to_infinitive',
    questions: [
      { question: "I don't know _____ to get to the airport.", options: { A: "what", B: "how", C: "which", D: "who" }, correct_answer: "B", explanation: "Dùng 'how + to V' để diễn tả cách thức: 'how to get to' = làm thế nào để đến." },
      { question: "Can you tell me _____ to buy this book?", options: { A: "what", B: "how", C: "where", D: "who" }, correct_answer: "C", explanation: "Dùng 'where + to V' để hỏi về nơi chốn: 'where to buy' = mua ở đâu." },
      { question: "She doesn't know _____ to wear to the party.", options: { A: "how", B: "where", C: "what", D: "who" }, correct_answer: "C", explanation: "Dùng 'what + to V' để hỏi về vật/thứ gì: 'what to wear' = mặc gì." },
      { question: "He hasn't decided _____ to go on holiday yet.", options: { A: "what", B: "how", C: "who", D: "when" }, correct_answer: "D", explanation: "Dùng 'when + to V' để hỏi về thời gian: 'when to go' = khi nào đi." },
      { question: "I'm not sure _____ to invite to my birthday party.", options: { A: "what", B: "how", C: "where", D: "who" }, correct_answer: "D", explanation: "Dùng 'who + to V' để hỏi về người: 'who to invite' = mời ai." },
      { question: "Could you show me _____ to use this machine?", options: { A: "what", B: "how", C: "where", D: "when" }, correct_answer: "B", explanation: "Dùng 'how + to V' để hỏi cách thức sử dụng: 'how to use' = cách sử dụng." },
      { question: "They haven't decided _____ to stay — at a hotel or a homestay.", options: { A: "how", B: "when", C: "where", D: "what" }, correct_answer: "C", explanation: "Dùng 'where + to V' vì hỏi về nơi ở: hotel hay homestay → nơi chốn." },
      { question: "Please tell me _____ to start the project.", options: { A: "where", B: "who", C: "when", D: "what" }, correct_answer: "C", explanation: "'when to start' = khi nào bắt đầu — hỏi về thời điểm." },
      { question: "We're discussing _____ to do about the pollution problem.", options: { A: "how", B: "where", C: "what", D: "who" }, correct_answer: "C", explanation: "'what to do about' = làm gì về vấn đề — hỏi về hành động." },
      { question: "She asked me _____ to cook Vietnamese pho.", options: { A: "what", B: "where", C: "who", D: "how" }, correct_answer: "D", explanation: "'how to cook' = cách nấu — hỏi về phương pháp." },
      { question: "I can't decide _____ shirt to buy — the blue one or the red one.", options: { A: "what", B: "which", C: "how", D: "where" }, correct_answer: "B", explanation: "Dùng 'which + N + to V' khi chọn giữa các lựa chọn cụ thể." },
      { question: "The teacher explained _____ to solve the math problem.", options: { A: "what", B: "where", C: "how", D: "who" }, correct_answer: "C", explanation: "'how to solve' = cách giải — hỏi về phương pháp làm bài." },
      { question: "Do you know _____ to turn off the computer?", options: { A: "what", B: "how", C: "who", D: "when" }, correct_answer: "B", explanation: "'how to turn off' = cách tắt — hỏi về cách thức thao tác." },
      { question: "She showed the children _____ to cross the road safely.", options: { A: "what", B: "when", C: "who", D: "how" }, correct_answer: "D", explanation: "'how to cross safely' = cách qua đường an toàn." },
      { question: "We need to decide _____ to meet tomorrow — at school or at the café.", options: { A: "how", B: "what", C: "where", D: "when" }, correct_answer: "C", explanation: "'where to meet' = gặp ở đâu — chọn giữa school và café → nơi chốn." },
      { question: "I wonder _____ to say in this situation.", options: { A: "what", B: "how", C: "where", D: "who" }, correct_answer: "A", explanation: "'what to say' = nói gì — hỏi về nội dung cần nói." },
      { question: "My mother taught me _____ to make spring rolls.", options: { A: "what", B: "where", C: "how", D: "who" }, correct_answer: "C", explanation: "'how to make' = cách làm — hỏi về phương pháp chế biến." },
      { question: "He can't figure out _____ to fix his bicycle.", options: { A: "where", B: "what", C: "how", D: "when" }, correct_answer: "C", explanation: "'how to fix' = cách sửa — hỏi về cách thức sửa chữa." },
      { question: "Tom didn't know _____ to send the letter to.", options: { A: "how", B: "what", C: "where", D: "who" }, correct_answer: "D", explanation: "'who to send to' = gửi cho ai — hỏi về đối tượng nhận." },
      { question: "The students are learning _____ to write a formal email.", options: { A: "what", B: "how", C: "where", D: "who" }, correct_answer: "B", explanation: "'how to write' = cách viết — học phương pháp viết email." }
    ]
  },

  // =====================================================
  // 2. PHRASAL VERBS
  // =====================================================
  {
    topicId: 'phrasal_verbs',
    questions: [
      { question: "Please turn _____ the TV. I want to watch the news.", options: { A: "off", B: "on", C: "up", D: "down" }, correct_answer: "B", explanation: "'turn on' = bật (thiết bị). Muốn xem tin tức nên cần bật TV." },
      { question: "I need to look _____ some words in the dictionary.", options: { A: "up", B: "for", C: "after", D: "at" }, correct_answer: "A", explanation: "'look up' = tra cứu (từ điển). 'look up words' = tra từ." },
      { question: "She takes _____ her mother. They look very similar.", options: { A: "after", B: "off", C: "up", D: "after" }, correct_answer: "D", explanation: "'take after' = giống (người trong gia đình) về ngoại hình hoặc tính cách." },
      { question: "We had to put _____ the meeting until next week.", options: { A: "on", B: "off", C: "up", D: "away" }, correct_answer: "B", explanation: "'put off' = hoãn lại. 'put off the meeting' = hoãn cuộc họp." },
      { question: "The plane took _____ at 6 a.m.", options: { A: "off", B: "on", C: "up", D: "out" }, correct_answer: "A", explanation: "'take off' = cất cánh (máy bay)." },
      { question: "Could you turn _____ the music? It's too loud.", options: { A: "on", B: "off", C: "down", D: "up" }, correct_answer: "C", explanation: "'turn down' = vặn nhỏ (âm lượng). 'too loud' → cần giảm âm lượng." },
      { question: "She gave _____ smoking last year.", options: { A: "up", B: "in", C: "away", D: "back" }, correct_answer: "A", explanation: "'give up' = từ bỏ. 'give up smoking' = bỏ hút thuốc." },
      { question: "I'm looking _____ my lost keys. Have you seen them?", options: { A: "up", B: "after", C: "for", D: "at" }, correct_answer: "C", explanation: "'look for' = tìm kiếm. 'look for keys' = tìm chìa khóa." },
      { question: "He turned _____ the invitation because he was busy.", options: { A: "on", B: "off", C: "down", D: "up" }, correct_answer: "C", explanation: "'turn down' = từ chối (lời mời). Anh ấy bận nên từ chối." },
      { question: "Let me write _____ your phone number.", options: { A: "up", B: "down", C: "off", D: "on" }, correct_answer: "B", explanation: "'write down' = ghi lại, ghi chép." },
      { question: "The children are looking forward _____ the summer holiday.", options: { A: "for", B: "at", C: "to", D: "up" }, correct_answer: "C", explanation: "'look forward to' = mong chờ, trông đợi." },
      { question: "Who looks _____ the baby when you go to work?", options: { A: "for", B: "after", C: "up", D: "at" }, correct_answer: "B", explanation: "'look after' = chăm sóc. 'look after the baby' = chăm em bé." },
      { question: "Don't forget to switch _____ the lights before you leave.", options: { A: "on", B: "up", C: "off", D: "down" }, correct_answer: "C", explanation: "'switch off' = tắt (đèn/thiết bị). Tắt đèn trước khi rời đi." },
      { question: "She ran _____ of milk, so she went to the store.", options: { A: "out", B: "into", C: "away", D: "off" }, correct_answer: "A", explanation: "'run out of' = hết, cạn kiệt. 'run out of milk' = hết sữa." },
      { question: "I came _____ an old friend at the supermarket.", options: { A: "up", B: "across", C: "into", D: "by" }, correct_answer: "B", explanation: "'come across' = tình cờ gặp. Cũng có thể dùng 'run into'." },
      { question: "Please fill _____ this form with your personal information.", options: { A: "up", B: "out", C: "in", D: "on" }, correct_answer: "C", explanation: "'fill in' = điền vào (biểu mẫu). 'fill in the form' = điền vào mẫu đơn." },
      { question: "The car broke _____ on the way to school.", options: { A: "up", B: "out", C: "off", D: "down" }, correct_answer: "D", explanation: "'break down' = hỏng, bị hư (máy móc/xe cộ)." },
      { question: "He grew _____ in a small village in the countryside.", options: { A: "out", B: "up", C: "off", D: "on" }, correct_answer: "B", explanation: "'grow up' = lớn lên, trưởng thành." },
      { question: "We should cut _____ on plastic bags to protect the environment.", options: { A: "up", B: "off", C: "down", D: "out" }, correct_answer: "C", explanation: "'cut down on' = cắt giảm. 'cut down on plastic' = giảm sử dụng nhựa." },
      { question: "She set _____ on a journey around Vietnam.", options: { A: "off", B: "up", C: "down", D: "on" }, correct_answer: "A", explanation: "'set off' = khởi hành, bắt đầu (chuyến đi)." }
    ]
  },

  // =====================================================
  // 3. DOUBLE COMPARATIVES
  // =====================================================
  {
    topicId: 'double_comparatives',
    questions: [
      { question: "The _____ you study, the better results you'll get.", options: { A: "harder", B: "hardest", C: "more hard", D: "most hard" }, correct_answer: "A", explanation: "So sánh kép: The + comparative, the + comparative. 'hard' → 'harder'." },
      { question: "The more you practice English, the _____ you speak.", options: { A: "more fluent", B: "most fluent", C: "more fluently", D: "fluent" }, correct_answer: "C", explanation: "Cần trạng từ bổ nghĩa cho động từ 'speak': 'more fluently'." },
      { question: "_____ it gets, the more clothes we need to wear.", options: { A: "The colder", B: "The coldest", C: "The more cold", D: "Colder" }, correct_answer: "A", explanation: "So sánh kép: The + comparative (colder), the + comparative." },
      { question: "The more expensive the hotel is, the _____ the service is.", options: { A: "good", B: "best", C: "better", D: "more good" }, correct_answer: "C", explanation: "So sánh kép: 'good' → 'better' (bất quy tắc)." },
      { question: "The sooner we leave, _____ we will arrive.", options: { A: "the earlier", B: "the earliest", C: "earlier", D: "the more early" }, correct_answer: "A", explanation: "The sooner..., the earlier... — cả hai đều dùng comparative." },
      { question: "The _____ the book is, the more time I need to read it.", options: { A: "long", B: "longest", C: "more long", D: "longer" }, correct_answer: "D", explanation: "'long' → 'longer' trong cấu trúc so sánh kép." },
      { question: "The less you eat, the _____ you become.", options: { A: "thin", B: "thinnest", C: "thinner", D: "more thin" }, correct_answer: "C", explanation: "The less..., the thinner (comparative of 'thin')." },
      { question: "_____ I learn about Vietnamese culture, the more I love it.", options: { A: "More", B: "The more", C: "The most", D: "Most" }, correct_answer: "B", explanation: "Cấu trúc so sánh kép bắt đầu bằng 'The more'." },
      { question: "The higher you climb, the _____ it becomes.", options: { A: "cold", B: "colder", C: "coldest", D: "more cold" }, correct_answer: "B", explanation: "So sánh kép: The higher..., the colder..." },
      { question: "The more beautiful the place, _____ tourists it attracts.", options: { A: "the more", B: "the most", C: "more", D: "most" }, correct_answer: "A", explanation: "Cấu trúc: The + comparative, the more + N." },
      { question: "The _____ you exercise, the healthier you will be.", options: { A: "much", B: "more", C: "most", D: "many" }, correct_answer: "B", explanation: "The more + S + V, the + comparative + S + V." },
      { question: "_____ we waited, the more impatient we became.", options: { A: "Long", B: "Longer", C: "The longer", D: "The longest" }, correct_answer: "C", explanation: "Cấu trúc so sánh kép bắt đầu bằng 'The longer'." },
      { question: "The richer he gets, _____ friends he has.", options: { A: "the fewer", B: "the less", C: "fewer", D: "less" }, correct_answer: "A", explanation: "'friends' là danh từ đếm được → dùng 'fewer'. The richer..., the fewer..." },
      { question: "The more carefully you drive, the _____ accidents you'll have.", options: { A: "less", B: "fewer", C: "little", D: "few" }, correct_answer: "B", explanation: "'accidents' là danh từ đếm được → 'fewer accidents'." },
      { question: "_____ you read, the more knowledge you gain.", options: { A: "More", B: "The most", C: "The more", D: "Most" }, correct_answer: "C", explanation: "Bắt đầu bằng 'The more' trong cấu trúc so sánh kép." },
      { question: "The closer the exam gets, the _____ nervous I feel.", options: { A: "much", B: "more", C: "most", D: "very" }, correct_answer: "B", explanation: "The closer..., the more nervous — 'nervous' là tính từ dài → dùng 'more'." },
      { question: "The _____ sleep you get, the worse you'll feel.", options: { A: "fewer", B: "less", C: "little", D: "few" }, correct_answer: "B", explanation: "'sleep' là danh từ không đếm được → dùng 'less'." },
      { question: "The faster the car goes, _____ dangerous it becomes.", options: { A: "more", B: "the more", C: "most", D: "the most" }, correct_answer: "B", explanation: "So sánh kép: The faster..., the more dangerous..." },
      { question: "The _____ money he earns, the more he spends.", options: { A: "many", B: "much", C: "more", D: "most" }, correct_answer: "C", explanation: "The more money..., the more he spends. 'more' là comparative." },
      { question: "_____ the problem is, the longer it takes to solve.", options: { A: "The more complicated", B: "More complicated", C: "Most complicated", D: "Complicated" }, correct_answer: "A", explanation: "'complicated' là tính từ dài → 'The more complicated'." }
    ]
  },

  // =====================================================
  // 4. MODAL VERBS IN FIRST CONDITIONAL SENTENCE
  // =====================================================
  {
    topicId: 'modal_verbs_conditional_1',
    questions: [
      { question: "If it rains tomorrow, we _____ stay at home.", options: { A: "would", B: "will", C: "can", D: "could" }, correct_answer: "B", explanation: "Câu điều kiện loại 1: If + hiện tại đơn, S + will + V." },
      { question: "If you _____ hard, you will pass the exam.", options: { A: "study", B: "will study", C: "studied", D: "studies" }, correct_answer: "A", explanation: "Mệnh đề If dùng thì hiện tại đơn, không dùng 'will'." },
      { question: "If she finishes early, she _____ help you.", options: { A: "must", B: "can", C: "could", D: "would" }, correct_answer: "B", explanation: "Modal verb 'can' (có thể) trong câu điều kiện loại 1." },
      { question: "_____ you don't hurry, you'll miss the bus.", options: { A: "Unless", B: "If", C: "When", D: "Although" }, correct_answer: "B", explanation: "If + S + don't + V = Nếu không... thì sẽ..." },
      { question: "Unless you study harder, you _____ fail the test.", options: { A: "won't", B: "will", C: "can", D: "must" }, correct_answer: "B", explanation: "Unless = If...not. 'Unless you study harder, you will fail' = Nếu bạn không học chăm hơn, bạn sẽ trượt." },
      { question: "If he _____ the homework, the teacher might punish him.", options: { A: "don't do", B: "doesn't do", C: "won't do", D: "didn't do" }, correct_answer: "B", explanation: "Mệnh đề If: hiện tại đơn. 'he' → 'doesn't do'." },
      { question: "If they save enough money, they _____ be able to buy a new car.", options: { A: "would", B: "could", C: "will", D: "can" }, correct_answer: "C", explanation: "Câu điều kiện loại 1: If + hiện tại đơn, S + will + be able to." },
      { question: "You should bring an umbrella if it _____.", options: { A: "will rain", B: "rained", C: "rains", D: "rain" }, correct_answer: "C", explanation: "Mệnh đề If dùng hiện tại đơn: 'it rains' (ngôi 3 số ít)." },
      { question: "If I see her, I _____ give her your message.", options: { A: "will", B: "would", C: "can", D: "could" }, correct_answer: "A", explanation: "Câu điều kiện loại 1: will + V nguyên mẫu." },
      { question: "Unless she _____ the medicine, she won't get better.", options: { A: "take", B: "takes", C: "took", D: "will take" }, correct_answer: "B", explanation: "Unless + hiện tại đơn: 'she takes' (ngôi 3 số ít)." },
      { question: "If you mix red and yellow, you _____ orange.", options: { A: "get", B: "will get", C: "got", D: "would get" }, correct_answer: "A", explanation: "Sự thật hiển nhiên dùng hiện tại đơn ở cả hai vế (conditional 0)." },
      { question: "If the weather is nice, we _____ go to the beach.", options: { A: "may", B: "would", C: "could have", D: "might have" }, correct_answer: "A", explanation: "Modal 'may' (có lẽ sẽ) trong câu điều kiện loại 1." },
      { question: "If you _____ to bed late, you will feel tired tomorrow.", options: { A: "go", B: "will go", C: "went", D: "goes" }, correct_answer: "A", explanation: "'you' → 'go' (hiện tại đơn trong mệnh đề If)." },
      { question: "She _____ pass the test if she doesn't review her lessons.", options: { A: "will", B: "won't", C: "can", D: "would" }, correct_answer: "B", explanation: "'won't pass' — nếu không ôn bài thì sẽ không đậu." },
      { question: "If we _____ trees, the air quality will improve.", options: { A: "plant", B: "will plant", C: "planted", D: "planting" }, correct_answer: "A", explanation: "Mệnh đề If dùng hiện tại đơn: 'we plant'." },
      { question: "Unless it stops raining, we _____ have the picnic.", options: { A: "will", B: "won't", C: "can", D: "must" }, correct_answer: "B", explanation: "Unless = If...not. Nếu trời không ngừng mưa → sẽ không đi picnic." },
      { question: "If you _____ late again, the teacher will be angry.", options: { A: "are", B: "will be", C: "were", D: "was" }, correct_answer: "A", explanation: "Mệnh đề If dùng hiện tại đơn: 'you are'." },
      { question: "If he asks me nicely, I _____ lend him some money.", options: { A: "would", B: "will", C: "could have", D: "had" }, correct_answer: "B", explanation: "Câu điều kiện loại 1: will + V nguyên mẫu." },
      { question: "We'll go swimming _____ the weather is good.", options: { A: "unless", B: "if", C: "although", D: "despite" }, correct_answer: "B", explanation: "'if' = nếu. Nếu thời tiết tốt → sẽ đi bơi." },
      { question: "If you heat ice, it _____.", options: { A: "will melt", B: "melts", C: "melted", D: "would melt" }, correct_answer: "B", explanation: "Sự thật khoa học (conditional 0): cả 2 vế dùng hiện tại đơn." }
    ]
  },

  // =====================================================
  // 5. PAST CONTINUOUS
  // =====================================================
  {
    topicId: 'past_continuous',
    questions: [
      { question: "I _____ dinner when the phone rang.", options: { A: "was cooking", B: "cooked", C: "am cooking", D: "cook" }, correct_answer: "A", explanation: "Past Continuous diễn tả hành động đang xảy ra khi một hành động khác xen vào (rang = Past Simple)." },
      { question: "While she _____ TV, her brother was doing homework.", options: { A: "watched", B: "was watching", C: "watches", D: "is watching" }, correct_answer: "B", explanation: "'While + Past Continuous' diễn tả 2 hành động xảy ra đồng thời trong quá khứ." },
      { question: "At 8 o'clock last night, they _____ a movie.", options: { A: "watch", B: "watched", C: "were watching", D: "are watching" }, correct_answer: "C", explanation: "Past Continuous diễn tả hành động đang diễn ra tại thời điểm cụ thể trong quá khứ." },
      { question: "He _____ when his mother called him.", options: { A: "slept", B: "sleeps", C: "was sleeping", D: "is sleeping" }, correct_answer: "C", explanation: "Hành động đang xảy ra (sleeping) bị xen ngang bởi hành động khác (called)." },
      { question: "_____ you studying when I came to your house?", options: { A: "Was", B: "Were", C: "Did", D: "Are" }, correct_answer: "B", explanation: "Câu hỏi Past Continuous: Were + you + V-ing?" },
      { question: "While I _____ to school, I met my old friend.", options: { A: "walk", B: "walked", C: "was walking", D: "am walking" }, correct_answer: "C", explanation: "'While + Past Continuous' + Past Simple: đang đi học thì gặp bạn cũ." },
      { question: "She _____ a letter when the lights went out.", options: { A: "wrote", B: "was writing", C: "writes", D: "is writing" }, correct_answer: "B", explanation: "Hành động đang viết (was writing) bị ngắt bởi mất điện (went out)." },
      { question: "The children _____ in the garden when it started to rain.", options: { A: "play", B: "played", C: "were playing", D: "are playing" }, correct_answer: "C", explanation: "Bọn trẻ đang chơi (were playing) khi trời bắt đầu mưa (started)." },
      { question: "What _____ you doing at 9 p.m. yesterday?", options: { A: "was", B: "were", C: "did", D: "are" }, correct_answer: "B", explanation: "Câu hỏi Past Continuous với 'you': Were you doing...?" },
      { question: "We _____ when we heard a strange noise outside.", options: { A: "slept", B: "sleep", C: "were sleeping", D: "had slept" }, correct_answer: "C", explanation: "Đang ngủ (were sleeping) thì nghe tiếng lạ (heard)." },
      { question: "He fell off his bike while he _____ too fast.", options: { A: "rode", B: "was riding", C: "rides", D: "is riding" }, correct_answer: "B", explanation: "'While + Past Continuous': trong khi đang đạp xe quá nhanh." },
      { question: "At this time yesterday, I _____ for the English test.", options: { A: "study", B: "studied", C: "was studying", D: "am studying" }, correct_answer: "C", explanation: "'At this time yesterday' → Past Continuous: đang ôn lúc đó." },
      { question: "She _____ when she cut her finger.", options: { A: "was cooking", B: "cooked", C: "cooks", D: "is cooking" }, correct_answer: "A", explanation: "Đang nấu ăn (was cooking) thì bị đứt tay (cut)." },
      { question: "The students _____ attention when the teacher came in.", options: { A: "don't pay", B: "didn't pay", C: "weren't paying", D: "wasn't paying" }, correct_answer: "C", explanation: "'students' (số nhiều) → 'weren't paying attention' khi thầy vào." },
      { question: "While my father _____, my mother was washing the dishes.", options: { A: "read", B: "reads", C: "was reading", D: "is reading" }, correct_answer: "C", explanation: "2 hành động đồng thời: While + Past Continuous, Past Continuous." },
      { question: "I _____ in the park when I saw a beautiful butterfly.", options: { A: "jog", B: "jogged", C: "was jogging", D: "am jogging" }, correct_answer: "C", explanation: "Đang chạy bộ (was jogging) thì thấy bướm (saw)." },
      { question: "_____ it raining when you left home this morning?", options: { A: "Is", B: "Was", C: "Were", D: "Did" }, correct_answer: "B", explanation: "Câu hỏi Past Continuous: Was + it + V-ing? (it → was)." },
      { question: "They _____ dinner when the earthquake happened.", options: { A: "have", B: "had", C: "were having", D: "are having" }, correct_answer: "C", explanation: "Đang ăn tối (were having) khi động đất xảy ra (happened)." },
      { question: "The baby _____ all night, so we couldn't sleep.", options: { A: "cried", B: "was crying", C: "cries", D: "is crying" }, correct_answer: "B", explanation: "Past Continuous diễn tả hành động kéo dài suốt đêm, ảnh hưởng hành động khác." },
      { question: "While she _____ the house, she found some old photos.", options: { A: "cleans", B: "cleaned", C: "was cleaning", D: "has cleaned" }, correct_answer: "C", explanation: "'While + Past Continuous': đang dọn nhà thì tìm thấy ảnh cũ." }
    ]
  },

  // =====================================================
  // 6. WISH + PAST SIMPLE
  // =====================================================
  {
    topicId: 'wish_past_simple',
    questions: [
      { question: "I wish I _____ a car. I have to take the bus every day.", options: { A: "have", B: "has", C: "had", D: "having" }, correct_answer: "C", explanation: "Wish + Past Simple: I wish I had... (ước có xe nhưng thực tế không có)." },
      { question: "She wishes she _____ speak English fluently.", options: { A: "can", B: "could", C: "will", D: "may" }, correct_answer: "B", explanation: "Wish + could + V: ước có thể (can't → could)." },
      { question: "I wish it _____ raining. I want to go outside.", options: { A: "stops", B: "stopped", C: "will stop", D: "stop" }, correct_answer: "B", explanation: "Wish + Past Simple: ước nó ngừng mưa (thực tế đang mưa)." },
      { question: "He wishes he _____ taller.", options: { A: "is", B: "was", C: "were", D: "be" }, correct_answer: "C", explanation: "Wish + were (dùng cho tất cả ngôi): I wish he were taller." },
      { question: "I wish I _____ in a big city. I live in a small village.", options: { A: "live", B: "lives", C: "lived", D: "living" }, correct_answer: "C", explanation: "Wish + Past Simple: ước sống ở thành phố lớn (thực tế sống ở làng nhỏ)." },
      { question: "She wishes she _____ have to work so hard.", options: { A: "doesn't", B: "don't", C: "didn't", D: "won't" }, correct_answer: "C", explanation: "Wish + didn't + V (phủ định): ước không phải làm việc vất vả." },
      { question: "I wish I _____ more time to read books.", options: { A: "have", B: "has", C: "had", D: "having" }, correct_answer: "C", explanation: "Wish + had (Past Simple): ước có nhiều thời gian hơn." },
      { question: "He doesn't have many friends. He wishes he _____ more friends.", options: { A: "has", B: "have", C: "had", D: "having" }, correct_answer: "C", explanation: "Wish + had: ước có nhiều bạn hơn (trái với thực tế)." },
      { question: "I wish the weather _____ warmer today.", options: { A: "is", B: "was", C: "were", D: "be" }, correct_answer: "C", explanation: "Wish + were (dùng cho tất cả ngôi, đặc biệt trong văn viết)." },
      { question: "They wish they _____ a bigger house.", options: { A: "own", B: "owns", C: "owned", D: "owning" }, correct_answer: "C", explanation: "Wish + Past Simple (owned): ước sở hữu nhà lớn hơn." },
      { question: "I wish I _____ good at math.", options: { A: "am", B: "is", C: "was", D: "were" }, correct_answer: "D", explanation: "Wish + were: ước giỏi toán (thực tế không giỏi). 'were' dùng cho tất cả ngôi." },
      { question: "She can't swim. She wishes she _____ swim.", options: { A: "can", B: "could", C: "will", D: "would" }, correct_answer: "B", explanation: "Wish + could: ước có thể bơi (can't → could)." },
      { question: "I don't know his phone number. I wish I _____ it.", options: { A: "know", B: "knows", C: "knew", D: "known" }, correct_answer: "C", explanation: "Wish + Past Simple (knew): ước biết số điện thoại (thực tế không biết)." },
      { question: "We have an exam tomorrow. I wish we _____ have an exam.", options: { A: "don't", B: "doesn't", C: "didn't", D: "won't" }, correct_answer: "C", explanation: "Wish + didn't + V: ước không có bài kiểm tra (trái thực tế)." },
      { question: "She is short. She wishes she _____ taller.", options: { A: "is", B: "was", C: "were", D: "be" }, correct_answer: "C", explanation: "Wish + were + adj (comparative): ước cao hơn." },
      { question: "I wish my parents _____ me play video games.", options: { A: "let", B: "lets", C: "will let", D: "would let" }, correct_answer: "A", explanation: "Wish + Past Simple (let — đã ở dạng quá khứ): ước bố mẹ cho chơi game." },
      { question: "Tom wishes he _____ a famous singer.", options: { A: "is", B: "was", C: "were", D: "will be" }, correct_answer: "C", explanation: "Wish + were: ước là ca sĩ nổi tiếng. 'were' cho tất cả ngôi trong câu ước." },
      { question: "I wish the school _____ closer to my house.", options: { A: "is", B: "was", C: "were", D: "be" }, correct_answer: "C", explanation: "Wish + were: ước trường gần nhà hơn (trái thực tế)." },
      { question: "She hates the noise. She wishes she _____ in a quiet place.", options: { A: "live", B: "lives", C: "lived", D: "living" }, correct_answer: "C", explanation: "Wish + Past Simple (lived): ước sống ở nơi yên tĩnh." },
      { question: "I wish I _____ the answer to this question.", options: { A: "know", B: "knows", C: "knew", D: "known" }, correct_answer: "C", explanation: "Wish + Past Simple (knew): ước biết đáp án (thực tế không biết)." }
    ]
  },

  // =====================================================
  // 7. PRESENT PERFECT
  // =====================================================
  {
    topicId: 'present_perfect',
    questions: [
      { question: "She _____ in this city since 2018.", options: { A: "lives", B: "lived", C: "has lived", D: "is living" }, correct_answer: "C", explanation: "'since 2018' → dùng Present Perfect: has lived." },
      { question: "I _____ never been to Japan.", options: { A: "has", B: "have", C: "am", D: "was" }, correct_answer: "B", explanation: "'I have never + V3': chưa bao giờ đến Nhật." },
      { question: "He _____ this book for three days.", options: { A: "read", B: "reads", C: "has read", D: "is reading" }, correct_answer: "C", explanation: "'for three days' → Present Perfect: has read." },
      { question: "Have you ever _____ Vietnamese food?", options: { A: "try", B: "tried", C: "trying", D: "tries" }, correct_answer: "B", explanation: "Have you ever + V3 (tried): Bạn đã bao giờ thử chưa?" },
      { question: "My sister _____ to London three times.", options: { A: "has been", B: "was", C: "goes", D: "went" }, correct_answer: "A", explanation: "'three times' → Present Perfect: has been (đã đi 3 lần)." },
      { question: "I have known him _____ a long time.", options: { A: "since", B: "for", C: "at", D: "in" }, correct_answer: "B", explanation: "'for + khoảng thời gian': for a long time." },
      { question: "She has lived here _____ 2015.", options: { A: "for", B: "since", C: "at", D: "in" }, correct_answer: "B", explanation: "'since + mốc thời gian': since 2015." },
      { question: "They _____ just finished their homework.", options: { A: "has", B: "have", C: "are", D: "were" }, correct_answer: "B", explanation: "'They have just + V3': vừa mới hoàn thành." },
      { question: "How long _____ you lived in this house?", options: { A: "do", B: "did", C: "have", D: "are" }, correct_answer: "C", explanation: "'How long have you + V3?' — hỏi khoảng thời gian với Present Perfect." },
      { question: "He _____ already eaten lunch.", options: { A: "have", B: "has", C: "is", D: "was" }, correct_answer: "B", explanation: "'He has already + V3': đã ăn trưa rồi." },
      { question: "I haven't seen her _____ last Monday.", options: { A: "for", B: "since", C: "at", D: "from" }, correct_answer: "B", explanation: "'since + mốc thời gian': since last Monday." },
      { question: "She _____ written five emails today.", options: { A: "have", B: "has", C: "is", D: "was" }, correct_answer: "B", explanation: "'She has + V3' (ngôi 3 số ít dùng 'has')." },
      { question: "We _____ not met before. Nice to meet you.", options: { A: "has", B: "have", C: "did", D: "are" }, correct_answer: "B", explanation: "'We have not met' = chưa gặp bao giờ." },
      { question: "The train has just _____.", options: { A: "left", B: "leave", C: "leaves", D: "leaving" }, correct_answer: "A", explanation: "has + just + V3 (left): tàu vừa rời đi." },
      { question: "_____ she ever visited Ha Long Bay?", options: { A: "Does", B: "Did", C: "Has", D: "Is" }, correct_answer: "C", explanation: "Has + she + ever + V3? — câu hỏi Present Perfect ngôi 3." },
      { question: "I have lived here _____ ten years.", options: { A: "since", B: "for", C: "at", D: "in" }, correct_answer: "B", explanation: "'for + khoảng thời gian': for ten years." },
      { question: "She started learning English five years ago. She _____ English for five years.", options: { A: "learns", B: "learned", C: "has learned", D: "is learning" }, correct_answer: "C", explanation: "Chuyển từ 'started...ago' → 'has learned...for' (Present Perfect)." },
      { question: "This is the best movie I _____ ever _____.", options: { A: "have / seen", B: "has / seen", C: "did / see", D: "was / seen" }, correct_answer: "A", explanation: "'I have ever seen' — so sánh nhất với Present Perfect." },
      { question: "My parents _____ married for 25 years.", options: { A: "are", B: "were", C: "have been", D: "has been" }, correct_answer: "C", explanation: "'for 25 years' → Present Perfect: have been married." },
      { question: "He _____ to the doctor yet.", options: { A: "doesn't go", B: "didn't go", C: "hasn't gone", D: "won't go" }, correct_answer: "C", explanation: "'yet' dùng với Present Perfect phủ định: hasn't gone yet." }
    ]
  },

  // =====================================================
  // 8. VERBS + TO INFINITIVE
  // =====================================================
  {
    topicId: 'verbs_to_infinitive',
    questions: [
      { question: "She decided _____ abroad next year.", options: { A: "study", B: "studying", C: "to study", D: "studied" }, correct_answer: "C", explanation: "'decide + to V': quyết định làm gì." },
      { question: "He wants _____ a doctor when he grows up.", options: { A: "become", B: "to become", C: "becoming", D: "became" }, correct_answer: "B", explanation: "'want + to V': muốn trở thành bác sĩ." },
      { question: "I hope _____ you again soon.", options: { A: "see", B: "seeing", C: "to see", D: "saw" }, correct_answer: "C", explanation: "'hope + to V': hy vọng gặp lại bạn." },
      { question: "They agreed _____ the project together.", options: { A: "do", B: "doing", C: "to do", D: "did" }, correct_answer: "C", explanation: "'agree + to V': đồng ý làm dự án cùng nhau." },
      { question: "He promised _____ home early.", options: { A: "come", B: "to come", C: "coming", D: "came" }, correct_answer: "B", explanation: "'promise + to V': hứa về nhà sớm." },
      { question: "She refused _____ the door.", options: { A: "open", B: "opening", C: "to open", D: "opened" }, correct_answer: "C", explanation: "'refuse + to V': từ chối mở cửa." },
      { question: "I need _____ some groceries after work.", options: { A: "buy", B: "to buy", C: "buying", D: "bought" }, correct_answer: "B", explanation: "'need + to V': cần mua thực phẩm." },
      { question: "They plan _____ a new house next year.", options: { A: "build", B: "building", C: "to build", D: "built" }, correct_answer: "C", explanation: "'plan + to V': dự định xây nhà mới." },
      { question: "She offered _____ me with the heavy bags.", options: { A: "help", B: "to help", C: "helping", D: "helped" }, correct_answer: "B", explanation: "'offer + to V': đề nghị giúp đỡ." },
      { question: "He learned _____ a bicycle when he was 6.", options: { A: "ride", B: "riding", C: "to ride", D: "rode" }, correct_answer: "C", explanation: "'learn + to V': học đạp xe." },
      { question: "I would like _____ a cup of coffee, please.", options: { A: "have", B: "having", C: "to have", D: "had" }, correct_answer: "C", explanation: "'would like + to V': muốn uống cà phê." },
      { question: "She managed _____ the exam despite being ill.", options: { A: "pass", B: "to pass", C: "passing", D: "passed" }, correct_answer: "B", explanation: "'manage + to V': xoay xở/cố gắng đậu kỳ thi." },
      { question: "He pretended _____ asleep when his mom came in.", options: { A: "be", B: "to be", C: "being", D: "was" }, correct_answer: "B", explanation: "'pretend + to V': giả vờ ngủ." },
      { question: "They expect _____ the project by Friday.", options: { A: "finish", B: "to finish", C: "finishing", D: "finished" }, correct_answer: "B", explanation: "'expect + to V': dự kiến hoàn thành." },
      { question: "I can't afford _____ a new laptop.", options: { A: "buy", B: "to buy", C: "buying", D: "bought" }, correct_answer: "B", explanation: "'afford + to V': có khả năng (tài chính) để mua." },
      { question: "She appears _____ very happy today.", options: { A: "be", B: "to be", C: "being", D: "is" }, correct_answer: "B", explanation: "'appear + to V': có vẻ hạnh phúc." },
      { question: "He tends _____ late for meetings.", options: { A: "be", B: "to be", C: "being", D: "been" }, correct_answer: "B", explanation: "'tend + to V': có xu hướng đi muộn." },
      { question: "She chose _____ at home instead of going out.", options: { A: "stay", B: "to stay", C: "staying", D: "stayed" }, correct_answer: "B", explanation: "'choose + to V': chọn ở nhà." },
      { question: "I forgot _____ the door. Let me go back.", options: { A: "lock", B: "to lock", C: "locking", D: "locked" }, correct_answer: "B", explanation: "'forget + to V': quên chưa làm (chưa khóa cửa → quay lại khóa)." },
      { question: "They asked me _____ them with the project.", options: { A: "help", B: "to help", C: "helping", D: "helped" }, correct_answer: "B", explanation: "'ask + O + to V': yêu cầu ai đó giúp." }
    ]
  },

  // =====================================================
  // 9. VERBS + V_ING
  // =====================================================
  {
    topicId: 'verbs_v_ing',
    questions: [
      { question: "She enjoys _____ English songs.", options: { A: "sing", B: "to sing", C: "singing", D: "sang" }, correct_answer: "C", explanation: "'enjoy + V-ing': thích hát — enjoy luôn đi với V-ing." },
      { question: "He avoids _____ junk food.", options: { A: "eat", B: "to eat", C: "eating", D: "ate" }, correct_answer: "C", explanation: "'avoid + V-ing': tránh ăn đồ ăn vặt." },
      { question: "I don't mind _____ you with your homework.", options: { A: "help", B: "to help", C: "helping", D: "helped" }, correct_answer: "C", explanation: "'mind + V-ing': ngại/phiền — 'I don't mind helping' = tôi không phiền giúp." },
      { question: "She suggested _____ to the cinema tonight.", options: { A: "go", B: "to go", C: "going", D: "went" }, correct_answer: "C", explanation: "'suggest + V-ing': gợi ý đi xem phim." },
      { question: "They finished _____ the report at 5 p.m.", options: { A: "write", B: "to write", C: "writing", D: "wrote" }, correct_answer: "C", explanation: "'finish + V-ing': hoàn thành việc viết báo cáo." },
      { question: "He admitted _____ the mistake.", options: { A: "make", B: "to make", C: "making", D: "made" }, correct_answer: "C", explanation: "'admit + V-ing': thừa nhận đã mắc lỗi." },
      { question: "She kept _____ even though she was tired.", options: { A: "run", B: "to run", C: "running", D: "ran" }, correct_answer: "C", explanation: "'keep + V-ing': tiếp tục chạy." },
      { question: "I can't imagine _____ without a phone.", options: { A: "live", B: "to live", C: "living", D: "lived" }, correct_answer: "C", explanation: "'imagine + V-ing': tưởng tượng sống mà không có điện thoại." },
      { question: "He denied _____ the money.", options: { A: "steal", B: "to steal", C: "stealing", D: "stole" }, correct_answer: "C", explanation: "'deny + V-ing': phủ nhận đã ăn cắp tiền." },
      { question: "She delayed _____ the project until next month.", options: { A: "start", B: "to start", C: "starting", D: "started" }, correct_answer: "C", explanation: "'delay + V-ing': trì hoãn bắt đầu dự án." },
      { question: "I miss _____ with my friends at school.", options: { A: "chat", B: "to chat", C: "chatting", D: "chatted" }, correct_answer: "C", explanation: "'miss + V-ing': nhớ việc trò chuyện với bạn." },
      { question: "He practices _____ the piano every day.", options: { A: "play", B: "to play", C: "playing", D: "played" }, correct_answer: "C", explanation: "'practice + V-ing': luyện tập chơi piano." },
      { question: "She considered _____ to another country.", options: { A: "move", B: "to move", C: "moving", D: "moved" }, correct_answer: "C", explanation: "'consider + V-ing': cân nhắc chuyển đi nước khác." },
      { question: "They recommended _____ this restaurant.", options: { A: "try", B: "to try", C: "trying", D: "tried" }, correct_answer: "C", explanation: "'recommend + V-ing': đề xuất thử nhà hàng này." },
      { question: "She can't help _____ when she watches comedy.", options: { A: "laugh", B: "to laugh", C: "laughing", D: "laughed" }, correct_answer: "C", explanation: "'can't help + V-ing': không thể nhịn cười." },
      { question: "He gave up _____ last year.", options: { A: "smoke", B: "to smoke", C: "smoking", D: "smoked" }, correct_answer: "C", explanation: "'give up + V-ing': bỏ hút thuốc." },
      { question: "I look forward to _____ from you.", options: { A: "hear", B: "to hear", C: "hearing", D: "heard" }, correct_answer: "C", explanation: "'look forward to + V-ing': mong chờ tin từ bạn. Lưu ý: 'to' ở đây là giới từ." },
      { question: "She risked _____ her job by speaking out.", options: { A: "lose", B: "to lose", C: "losing", D: "lost" }, correct_answer: "C", explanation: "'risk + V-ing': liều mất việc khi lên tiếng." },
      { question: "They spent two hours _____ the house.", options: { A: "clean", B: "to clean", C: "cleaning", D: "cleaned" }, correct_answer: "C", explanation: "'spend + time + V-ing': dành 2 giờ dọn nhà." },
      { question: "Would you mind _____ the window?", options: { A: "open", B: "to open", C: "opening", D: "opened" }, correct_answer: "C", explanation: "'Would you mind + V-ing?': Bạn có phiền mở cửa sổ không?" }
    ]
  },

  // =====================================================
  // 10. YES-NO QUESTIONS IN REPORTED SPEECH
  // =====================================================
  {
    topicId: 'reported_speech_yes_no',
    questions: [
      { question: "\"Do you like coffee?\" → He asked me _____ I liked coffee.", options: { A: "that", B: "what", C: "if", D: "do" }, correct_answer: "C", explanation: "Câu hỏi Yes/No → reported speech: asked + if/whether + S + V (lùi thì)." },
      { question: "\"Are you coming to the party?\" → She asked me if I _____ coming to the party.", options: { A: "am", B: "was", C: "is", D: "were" }, correct_answer: "B", explanation: "Lùi thì: am → was. 'She asked if I was coming'." },
      { question: "\"Can you swim?\" → He asked me if I _____ swim.", options: { A: "can", B: "could", C: "may", D: "will" }, correct_answer: "B", explanation: "Lùi thì: can → could." },
      { question: "\"Have you finished?\" → She asked him _____ he had finished.", options: { A: "that", B: "what", C: "whether", D: "which" }, correct_answer: "C", explanation: "Câu hỏi Yes/No → dùng 'whether' (hoặc 'if')." },
      { question: "\"Is it raining?\" → He asked if it _____ raining.", options: { A: "is", B: "was", C: "were", D: "has been" }, correct_answer: "B", explanation: "Lùi thì: is → was. 'He asked if it was raining'." },
      { question: "\"Did you see my keys?\" → She asked me if I _____ her keys.", options: { A: "see", B: "saw", C: "had seen", D: "have seen" }, correct_answer: "C", explanation: "Lùi thì: did see → had seen (Past Simple → Past Perfect)." },
      { question: "\"Will you help me?\" → He asked if I _____ help him.", options: { A: "will", B: "would", C: "can", D: "shall" }, correct_answer: "B", explanation: "Lùi thì: will → would." },
      { question: "\"Do you speak French?\" → She asked me _____ .", options: { A: "if I spoke French", B: "if I speak French", C: "do I speak French", D: "that I spoke French" }, correct_answer: "A", explanation: "Reported speech: if + S + V (lùi thì). 'speak' → 'spoke'." },
      { question: "\"Are you a student?\" → He asked me if I _____ a student.", options: { A: "am", B: "was", C: "were", D: "is" }, correct_answer: "B", explanation: "Lùi thì: am → was." },
      { question: "\"Does she know the answer?\" → He asked if she _____ the answer.", options: { A: "knows", B: "know", C: "knew", D: "known" }, correct_answer: "C", explanation: "Lùi thì: does know → knew." },
      { question: "\"Have you been to Hue?\" → She asked me whether I _____ to Hue.", options: { A: "have been", B: "had been", C: "was", D: "went" }, correct_answer: "B", explanation: "Lùi thì: have been → had been." },
      { question: "\"Is your brother at home?\" → She asked if my brother _____ at home.", options: { A: "is", B: "was", C: "were", D: "be" }, correct_answer: "B", explanation: "Lùi thì: is → was. Đổi 'your' → 'my'." },
      { question: "\"Can I borrow your pen?\" → He asked me if he _____ borrow my pen.", options: { A: "can", B: "may", C: "could", D: "would" }, correct_answer: "C", explanation: "Lùi thì: can → could. Đổi 'your' → 'my'." },
      { question: "\"Did they arrive on time?\" → She asked whether they _____ on time.", options: { A: "arrived", B: "had arrived", C: "arrive", D: "have arrived" }, correct_answer: "B", explanation: "Lùi thì: arrived → had arrived." },
      { question: "\"Are the children sleeping?\" → She asked if the children _____ sleeping.", options: { A: "are", B: "is", C: "was", D: "were" }, correct_answer: "D", explanation: "Lùi thì: are → were (children = số nhiều)." },
      { question: "\"Will it rain tomorrow?\" → He asked if it _____ rain the next day.", options: { A: "will", B: "would", C: "is going to", D: "may" }, correct_answer: "B", explanation: "Lùi thì: will → would. 'tomorrow' → 'the next day'." },
      { question: "\"Do you enjoy reading?\" → She asked me _____ I enjoyed reading.", options: { A: "that", B: "what", C: "if", D: "which" }, correct_answer: "C", explanation: "Câu hỏi Yes/No → dùng 'if' hoặc 'whether'." },
      { question: "In reported speech, Yes/No questions use _____ or whether.", options: { A: "that", B: "what", C: "if", D: "which" }, correct_answer: "C", explanation: "Quy tắc: câu hỏi Yes/No → dùng if/whether + S + V (lùi thì)." },
      { question: "\"Has she left?\" → He wanted to know if she _____.", options: { A: "left", B: "has left", C: "had left", D: "leaves" }, correct_answer: "C", explanation: "Lùi thì: has left → had left." },
      { question: "\"Were you at school yesterday?\" → She asked if I _____ at school the day before.", options: { A: "was", B: "had been", C: "am", D: "were" }, correct_answer: "B", explanation: "Lùi thì: were → had been. 'yesterday' → 'the day before'." }
    ]
  },

  // =====================================================
  // 11. RELATIVE PRONOUNS
  // =====================================================
  {
    topicId: 'relative_pronouns',
    questions: [
      { question: "The man _____ lives next door is a doctor.", options: { A: "which", B: "who", C: "whom", D: "whose" }, correct_answer: "B", explanation: "'who' thay thế cho chủ ngữ chỉ người: the man who lives..." },
      { question: "The book _____ I bought yesterday is very interesting.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "C", explanation: "'which' thay cho tân ngữ chỉ vật: the book which I bought." },
      { question: "The girl _____ father is a teacher studies very well.", options: { A: "who", B: "which", C: "whom", D: "whose" }, correct_answer: "D", explanation: "'whose' chỉ sở hữu: the girl whose father = cô gái mà bố cô ấy." },
      { question: "The person _____ you met yesterday is my uncle.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "B", explanation: "'whom' thay cho tân ngữ chỉ người: the person whom you met." },
      { question: "This is the house _____ I was born.", options: { A: "which", B: "where", C: "who", D: "that" }, correct_answer: "B", explanation: "'where' thay cho nơi chốn: the house where I was born." },
      { question: "The woman _____ is wearing a red dress is my teacher.", options: { A: "which", B: "whom", C: "who", D: "whose" }, correct_answer: "C", explanation: "'who' thay cho chủ ngữ chỉ người: the woman who is wearing." },
      { question: "The movie _____ we watched last night was boring.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "C", explanation: "'which' thay cho tân ngữ chỉ vật: the movie which we watched." },
      { question: "I know a man _____ wife is a famous singer.", options: { A: "who", B: "which", C: "whom", D: "whose" }, correct_answer: "D", explanation: "'whose' chỉ sở hữu: a man whose wife = người đàn ông mà vợ anh ấy." },
      { question: "The restaurant _____ we had dinner was excellent.", options: { A: "which", B: "that", C: "where", D: "whom" }, correct_answer: "C", explanation: "'where' thay cho nơi chốn: the restaurant where we had dinner." },
      { question: "The students _____ passed the exam will receive certificates.", options: { A: "which", B: "whom", C: "who", D: "whose" }, correct_answer: "C", explanation: "'who' thay cho chủ ngữ chỉ người (số nhiều)." },
      { question: "She is the teacher _____ I admire the most.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "B", explanation: "'whom' thay cho tân ngữ chỉ người: the teacher whom I admire." },
      { question: "The dog _____ bit me belongs to my neighbor.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "C", explanation: "'which' thay cho chủ ngữ chỉ động vật: the dog which bit me." },
      { question: "This is the reason _____ I was late.", options: { A: "which", B: "that", C: "why", D: "where" }, correct_answer: "C", explanation: "'why' thay cho lý do: the reason why I was late." },
      { question: "The boy _____ bicycle was stolen reported to the police.", options: { A: "who", B: "which", C: "whom", D: "whose" }, correct_answer: "D", explanation: "'whose' chỉ sở hữu: the boy whose bicycle = cậu bé mà xe đạp của cậu." },
      { question: "The city _____ I grew up has changed a lot.", options: { A: "which", B: "where", C: "that", D: "who" }, correct_answer: "B", explanation: "'where' thay cho nơi chốn: the city where I grew up." },
      { question: "I talked to the girl _____ car had broken down.", options: { A: "who", B: "which", C: "whose", D: "whom" }, correct_answer: "C", explanation: "'whose' chỉ sở hữu: the girl whose car = cô gái mà xe cô ấy." },
      { question: "The pen _____ you lent me doesn't work.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "C", explanation: "'which' thay cho tân ngữ chỉ vật: the pen which you lent me." },
      { question: "The man _____ she married is very kind.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "B", explanation: "'whom' thay cho tân ngữ chỉ người sau giới từ/động từ." },
      { question: "Do you remember the day _____ we first met?", options: { A: "which", B: "where", C: "when", D: "that" }, correct_answer: "C", explanation: "'when' thay cho thời gian: the day when we met." },
      { question: "The teacher _____ teaches us English is from Britain.", options: { A: "which", B: "whom", C: "who", D: "whose" }, correct_answer: "C", explanation: "'who' thay cho chủ ngữ chỉ người: the teacher who teaches." }
    ]
  },

  // =====================================================
  // 12. DEFINING RELATIVE CLAUSES
  // =====================================================
  {
    topicId: 'defining_relative_clauses',
    questions: [
      { question: "The woman _____ works at the bank is my neighbor.", options: { A: "who", B: "which", C: "whom", D: "whose" }, correct_answer: "A", explanation: "Mệnh đề quan hệ xác định: 'who' cho chủ ngữ chỉ người." },
      { question: "I like the cake _____ my mother made.", options: { A: "who", B: "which", C: "whom", D: "whose" }, correct_answer: "B", explanation: "Mệnh đề quan hệ xác định: 'which' cho tân ngữ chỉ vật." },
      { question: "The children _____ are playing in the yard are my cousins.", options: { A: "which", B: "whom", C: "that", D: "whose" }, correct_answer: "C", explanation: "'that' có thể thay cho 'who' trong mệnh đề xác định." },
      { question: "A defining relative clause _____ essential information about the noun.", options: { A: "gives", B: "give", C: "giving", D: "gave" }, correct_answer: "A", explanation: "MQHXĐ cung cấp thông tin cần thiết để xác định danh từ." },
      { question: "That is the hotel _____ we stayed during our holiday.", options: { A: "which", B: "where", C: "when", D: "who" }, correct_answer: "B", explanation: "'where' = in which: nơi mà chúng tôi ở." },
      { question: "The man _____ I told you about is coming tonight.", options: { A: "who", B: "which", C: "whose", D: "whom" }, correct_answer: "D", explanation: "'whom' cho tân ngữ: the man whom I told you about." },
      { question: "The car _____ is parked outside belongs to my father.", options: { A: "who", B: "that", C: "whom", D: "whose" }, correct_answer: "B", explanation: "'that' thay cho chủ ngữ chỉ vật trong MQHXĐ." },
      { question: "She's the artist _____ paintings are very famous.", options: { A: "who", B: "which", C: "whom", D: "whose" }, correct_answer: "D", explanation: "'whose' chỉ sở hữu: the artist whose paintings." },
      { question: "In a defining relative clause, the relative pronoun can sometimes be _____.", options: { A: "added", B: "omitted", C: "changed", D: "repeated" }, correct_answer: "B", explanation: "Đại từ quan hệ làm tân ngữ có thể lược bỏ trong MQHXĐ." },
      { question: "The book _____ cover is blue belongs to me.", options: { A: "that", B: "which", C: "whose", D: "whom" }, correct_answer: "C", explanation: "'whose' chỉ sở hữu cho cả người và vật: the book whose cover." },
      { question: "Is this the movie _____ you wanted to watch?", options: { A: "who", B: "that", C: "whose", D: "whom" }, correct_answer: "B", explanation: "'that' thay cho tân ngữ chỉ vật. Có thể lược bỏ." },
      { question: "The woman _____ bag was stolen called the police.", options: { A: "who", B: "that", C: "whose", D: "which" }, correct_answer: "C", explanation: "'whose' chỉ sở hữu: the woman whose bag was stolen." },
      { question: "I know a place _____ you can buy cheap books.", options: { A: "which", B: "that", C: "where", D: "whom" }, correct_answer: "C", explanation: "'where' = at which: nơi mà bạn có thể mua sách rẻ." },
      { question: "The students _____ homework was the best got prizes.", options: { A: "who", B: "which", C: "whose", D: "that" }, correct_answer: "C", explanation: "'whose homework' = bài tập của những học sinh ấy." },
      { question: "We can use 'that' instead of 'who' or 'which' in _____ relative clauses.", options: { A: "non-defining", B: "defining", C: "both", D: "neither" }, correct_answer: "B", explanation: "'that' chỉ dùng được trong MQHXĐ, KHÔNG dùng trong MQH không xác định." },
      { question: "The letters _____ I wrote were never sent.", options: { A: "who", B: "that", C: "whose", D: "whom" }, correct_answer: "B", explanation: "'that' cho tân ngữ chỉ vật trong MQHXĐ." },
      { question: "I met a boy _____ speaks three languages.", options: { A: "which", B: "whom", C: "who", D: "whose" }, correct_answer: "C", explanation: "'who' cho chủ ngữ chỉ người: a boy who speaks." },
      { question: "The school _____ I study is near the market.", options: { A: "that", B: "which", C: "where", D: "whose" }, correct_answer: "C", explanation: "'where' thay cho nơi chốn: the school where I study." },
      { question: "That's the dog _____ chased the cat.", options: { A: "who", B: "whom", C: "that", D: "whose" }, correct_answer: "C", explanation: "'that' cho chủ ngữ chỉ động vật." },
      { question: "The dress _____ she wore to the party was beautiful.", options: { A: "who", B: "whom", C: "which", D: "whose" }, correct_answer: "C", explanation: "'which' cho tân ngữ chỉ vật: the dress which she wore." }
    ]
  },

  // =====================================================
  // 13. NON-DEFINING RELATIVE CLAUSES
  // =====================================================
  {
    topicId: 'non_defining_relative_clauses',
    questions: [
      { question: "My sister, _____ lives in London, is a doctor.", options: { A: "that", B: "who", C: "which", D: "whom" }, correct_answer: "B", explanation: "MQH không xác định dùng 'who' cho người. KHÔNG dùng 'that'." },
      { question: "Ha Long Bay, _____ is in Vietnam, is a World Heritage Site.", options: { A: "that", B: "who", C: "which", D: "whom" }, correct_answer: "C", explanation: "MQH không xác định dùng 'which' cho vật/nơi chốn." },
      { question: "In non-defining relative clauses, we _____ use 'that'.", options: { A: "can", B: "should", C: "cannot", D: "must" }, correct_answer: "C", explanation: "Quy tắc: KHÔNG được dùng 'that' trong MQH không xác định." },
      { question: "Mr. Nguyen, _____ is 60 years old, still works every day.", options: { A: "that", B: "which", C: "who", D: "whom" }, correct_answer: "C", explanation: "'who' cho chủ ngữ chỉ người trong MQH không xác định." },
      { question: "Non-defining relative clauses are separated by _____.", options: { A: "periods", B: "colons", C: "commas", D: "semicolons" }, correct_answer: "C", explanation: "MQH không xác định được ngăn cách bởi dấu phẩy (commas)." },
      { question: "The Mekong River, _____ flows through Vietnam, is very long.", options: { A: "that", B: "who", C: "which", D: "whom" }, correct_answer: "C", explanation: "'which' cho vật (sông) trong MQH không xác định." },
      { question: "My teacher, _____ daughter won the prize, was very proud.", options: { A: "who", B: "which", C: "that", D: "whose" }, correct_answer: "D", explanation: "'whose' chỉ sở hữu: my teacher, whose daughter = thầy tôi, mà con gái thầy." },
      { question: "Paris, _____ is the capital of France, attracts millions of tourists.", options: { A: "that", B: "which", C: "who", D: "where" }, correct_answer: "B", explanation: "'which' cho nơi chốn (làm chủ ngữ) trong MQH không xác định." },
      { question: "My best friend, _____ I've known for 10 years, moved abroad.", options: { A: "that", B: "who", C: "whom", D: "which" }, correct_answer: "C", explanation: "'whom' cho tân ngữ chỉ người trong MQH không xác định." },
      { question: "The Ao Dai, _____ is the traditional dress of Vietnam, is very elegant.", options: { A: "that", B: "who", C: "which", D: "whom" }, correct_answer: "C", explanation: "'which' cho vật trong MQH không xác định." },
      { question: "A non-defining relative clause gives _____ information.", options: { A: "essential", B: "extra", C: "no", D: "wrong" }, correct_answer: "B", explanation: "MQH không xác định cung cấp thông tin BỔ SUNG (extra), không thiết yếu." },
      { question: "My grandfather, _____ is 80 years old, is still very healthy.", options: { A: "that", B: "which", C: "who", D: "whom" }, correct_answer: "C", explanation: "'who' cho chủ ngữ chỉ người." },
      { question: "Pho, _____ is a famous Vietnamese dish, is loved by many foreigners.", options: { A: "who", B: "that", C: "which", D: "whom" }, correct_answer: "C", explanation: "'which' cho vật (món ăn) trong MQH không xác định." },
      { question: "Einstein, _____ theory changed physics, was born in Germany.", options: { A: "who", B: "whose", C: "which", D: "that" }, correct_answer: "B", explanation: "'whose' chỉ sở hữu: Einstein, whose theory = Einstein, mà lý thuyết của ông." },
      { question: "Ho Chi Minh City, _____ I visited last summer, is very crowded.", options: { A: "that", B: "where", C: "which", D: "who" }, correct_answer: "C", explanation: "'which' cho tân ngữ chỉ nơi chốn (visited it) trong MQH không xác định." },
      { question: "We _____ omit the relative pronoun in non-defining relative clauses.", options: { A: "can", B: "should", C: "cannot", D: "must" }, correct_answer: "C", explanation: "KHÔNG được lược bỏ đại từ quan hệ trong MQH không xác định." },
      { question: "Da Nang, _____ has beautiful beaches, is popular with tourists.", options: { A: "that", B: "who", C: "which", D: "whom" }, correct_answer: "C", explanation: "'which' cho nơi chốn (làm chủ ngữ) trong MQH không xác định." },
      { question: "My mother, _____ cooks delicious food, is a wonderful person.", options: { A: "that", B: "which", C: "whom", D: "who" }, correct_answer: "D", explanation: "'who' cho chủ ngữ chỉ người trong MQH không xác định." },
      { question: "The Eiffel Tower, _____ was built in 1889, is in Paris.", options: { A: "that", B: "who", C: "which", D: "whom" }, correct_answer: "C", explanation: "'which' cho vật (tháp) trong MQH không xác định." },
      { question: "My neighbor, _____ dog is very noisy, apologized to me.", options: { A: "who", B: "which", C: "whose", D: "that" }, correct_answer: "C", explanation: "'whose' chỉ sở hữu: my neighbor, whose dog = hàng xóm, mà con chó của họ." }
    ]
  },

  // =====================================================
  // 14. SUGGEST / ADVISE / RECOMMEND
  // =====================================================
  {
    topicId: 'suggest_advise_recommend',
    questions: [
      { question: "I suggest _____ to bed early tonight.", options: { A: "go", B: "going", C: "to go", D: "went" }, correct_answer: "B", explanation: "'suggest + V-ing': gợi ý đi ngủ sớm." },
      { question: "She suggested that we _____ visit the museum.", options: { A: "can", B: "would", C: "should", D: "must" }, correct_answer: "C", explanation: "'suggest that + S + should + V': gợi ý nên đi thăm bảo tàng." },
      { question: "The doctor advised him _____ more exercise.", options: { A: "do", B: "doing", C: "to do", D: "did" }, correct_answer: "C", explanation: "'advise + O + to V': khuyên ai làm gì." },
      { question: "He recommended _____ that restaurant.", options: { A: "try", B: "trying", C: "to try", D: "tried" }, correct_answer: "B", explanation: "'recommend + V-ing': đề nghị thử nhà hàng đó." },
      { question: "Why don't we go to the beach? → I suggest _____ to the beach.", options: { A: "go", B: "going", C: "to go", D: "went" }, correct_answer: "B", explanation: "Chuyển 'Why don't we...' → 'I suggest + V-ing'." },
      { question: "She advises _____ at least 8 glasses of water a day.", options: { A: "drink", B: "to drink", C: "drinking", D: "drank" }, correct_answer: "C", explanation: "'advise + V-ing': khuyên uống nước (không có tân ngữ)." },
      { question: "I recommend that you _____ study harder for the exam.", options: { A: "will", B: "can", C: "should", D: "must" }, correct_answer: "C", explanation: "'recommend that + S + should + V': khuyên nên học chăm hơn." },
      { question: "Let's go swimming. → She suggested _____ swimming.", options: { A: "go", B: "going", C: "to go", D: "went" }, correct_answer: "B", explanation: "Chuyển 'Let's...' → 'She suggested + V-ing'." },
      { question: "The teacher suggested that the students _____ read more books.", options: { A: "would", B: "could", C: "should", D: "must" }, correct_answer: "C", explanation: "'suggest that + S + should + V': GV gợi ý HS nên đọc sách." },
      { question: "He advised me not _____ too much sugar.", options: { A: "eat", B: "eating", C: "to eat", D: "ate" }, correct_answer: "C", explanation: "'advise + O + not + to V': khuyên không ăn nhiều đường." },
      { question: "I suggest _____ public transport to reduce pollution.", options: { A: "use", B: "using", C: "to use", D: "used" }, correct_answer: "B", explanation: "'suggest + V-ing': gợi ý dùng phương tiện công cộng." },
      { question: "She recommended _____ this book to improve vocabulary.", options: { A: "read", B: "reading", C: "to read", D: "reads" }, correct_answer: "B", explanation: "'recommend + V-ing': đề nghị đọc cuốn sách này." },
      { question: "\"Why don't you see a doctor?\" → She _____ that I should see a doctor.", options: { A: "told", B: "said", C: "suggested", D: "wanted" }, correct_answer: "C", explanation: "Chuyển 'Why don't you...' → 'She suggested that I should...'." },
      { question: "The guide recommended _____ early to avoid the crowds.", options: { A: "arrive", B: "arriving", C: "to arrive", D: "arrived" }, correct_answer: "B", explanation: "'recommend + V-ing': đề xuất đến sớm." },
      { question: "He suggests that she _____ take a break.", options: { A: "will", B: "would", C: "should", D: "can" }, correct_answer: "C", explanation: "'suggest that + S + should + V': gợi ý nên nghỉ ngơi." },
      { question: "I advise you _____ careful when crossing the road.", options: { A: "be", B: "to be", C: "being", D: "are" }, correct_answer: "B", explanation: "'advise + O + to V': khuyên ai đó cẩn thận." },
      { question: "She suggested _____ a taxi instead of walking.", options: { A: "take", B: "taking", C: "to take", D: "took" }, correct_answer: "B", explanation: "'suggest + V-ing': gợi ý đi taxi thay vì đi bộ." },
      { question: "The doctor recommended that he _____ stop smoking.", options: { A: "will", B: "can", C: "should", D: "would" }, correct_answer: "C", explanation: "'recommend that + S + should + V': bác sĩ khuyên nên bỏ thuốc." },
      { question: "\"How about going to the cinema?\" → He suggested _____.", options: { A: "going to the cinema", B: "to go to the cinema", C: "go to the cinema", D: "we going to the cinema" }, correct_answer: "A", explanation: "Chuyển 'How about + V-ing' → 'suggested + V-ing'." },
      { question: "My teacher advised us _____ review our lessons regularly.", options: { A: "should", B: "to", C: "not", D: "for" }, correct_answer: "B", explanation: "'advise + O + to V': GV khuyên chúng tôi ôn bài thường xuyên." }
    ]
  },

  // =====================================================
  // 15. ADVERBIAL CLAUSES OF CONCESSION
  // =====================================================
  {
    topicId: 'concession_clauses',
    questions: [
      { question: "_____ it was raining, we went for a walk.", options: { A: "Despite", B: "Although", C: "Because", D: "So" }, correct_answer: "B", explanation: "'Although + mệnh đề' diễn tả sự nhượng bộ: mặc dù trời mưa." },
      { question: "_____ of the bad weather, we had a great time.", options: { A: "Although", B: "Though", C: "In spite", D: "However" }, correct_answer: "C", explanation: "'In spite of + N/V-ing': mặc dù thời tiết xấu." },
      { question: "She passed the exam _____ she didn't study hard.", options: { A: "although", B: "because", C: "so", D: "but" }, correct_answer: "A", explanation: "'although' = mặc dù: mặc dù cô ấy không học chăm." },
      { question: "_____ being tired, he continued working.", options: { A: "Although", B: "Despite", C: "Though", D: "However" }, correct_answer: "B", explanation: "'Despite + V-ing': mặc dù mệt." },
      { question: "He went to school _____ he was feeling sick.", options: { A: "despite", B: "in spite of", C: "even though", D: "however" }, correct_answer: "C", explanation: "'even though + mệnh đề': mặc dù anh ấy cảm thấy ốm." },
      { question: "Although she is rich, she _____ very simple.", options: { A: "live", B: "lives", C: "lived", D: "living" }, correct_answer: "B", explanation: "Mệnh đề chính dùng thì phù hợp: 'she lives' (hiện tại đơn)." },
      { question: "In spite of _____ hard, he didn't pass the exam.", options: { A: "study", B: "studying", C: "studied", D: "to study" }, correct_answer: "B", explanation: "'In spite of + V-ing': mặc dù học chăm." },
      { question: "_____ the traffic was heavy, she arrived on time.", options: { A: "Despite", B: "In spite of", C: "Although", D: "However" }, correct_answer: "C", explanation: "'Although + mệnh đề': mặc dù giao thông đông." },
      { question: "Despite _____ expensive, the restaurant is always full.", options: { A: "is", B: "was", C: "being", D: "be" }, correct_answer: "C", explanation: "'Despite + being + adj': mặc dù đắt." },
      { question: "She continued working, _____ she was exhausted.", options: { A: "despite", B: "in spite of", C: "though", D: "however" }, correct_answer: "C", explanation: "'though' (= although) + mệnh đề: dù kiệt sức." },
      { question: "Although he is young, he is _____ mature.", options: { A: "very", B: "too", C: "enough", D: "so" }, correct_answer: "A", explanation: "Although + S + V, S + V: mặc dù trẻ nhưng rất trưởng thành." },
      { question: "_____ having a headache, she went to work.", options: { A: "Although", B: "In spite of", C: "Even though", D: "However" }, correct_answer: "B", explanation: "'In spite of + V-ing/N': mặc dù bị đau đầu." },
      { question: "Even though she studied hard, she _____ the test.", options: { A: "passed", B: "pass", C: "failed", D: "fail" }, correct_answer: "C", explanation: "Even though (nhượng bộ): dù học chăm nhưng vẫn trượt." },
      { question: "Despite the rain, the match _____.", options: { A: "was cancelled", B: "continued", C: "stopped", D: "was postponed" }, correct_answer: "B", explanation: "Despite (nhượng bộ): mặc dù mưa, trận đấu vẫn tiếp tục." },
      { question: "Although → In spite of: 'Although it rained' = 'In spite of _____'.", options: { A: "it rained", B: "raining", C: "the rain", D: "rain" }, correct_answer: "C", explanation: "Chuyển mệnh đề → danh từ: 'the rain'." },
      { question: "She went out _____ it was very cold.", options: { A: "despite", B: "even though", C: "in spite of", D: "however" }, correct_answer: "B", explanation: "'even though + mệnh đề': mặc dù trời rất lạnh." },
      { question: "In spite of his _____, he failed the test.", options: { A: "effort", B: "efforts", C: "try", D: "trying" }, correct_answer: "B", explanation: "'In spite of + N (efforts)': mặc dù những nỗ lực của anh ấy." },
      { question: "_____ she speaks English fluently, she makes some mistakes.", options: { A: "Despite", B: "Although", C: "In spite of", D: "However" }, correct_answer: "B", explanation: "'Although + mệnh đề': mặc dù nói lưu loát." },
      { question: "Despite being poor, they are _____.", options: { A: "sad", B: "unhappy", C: "happy", D: "angry" }, correct_answer: "C", explanation: "Despite (nhượng bộ → ngược lại): dù nghèo nhưng vẫn hạnh phúc." },
      { question: "Even though the test was easy, many students _____ it.", options: { A: "passed", B: "enjoyed", C: "failed", D: "liked" }, correct_answer: "C", explanation: "Even though (nhượng bộ): dù bài thi dễ nhưng nhiều HS trượt." }
    ]
  },

  // =====================================================
  // 16. ADVERBIAL CLAUSES OF RESULTS
  // =====================================================
  {
    topicId: 'result_clauses',
    questions: [
      { question: "The movie was _____ interesting that I watched it twice.", options: { A: "such", B: "so", C: "very", D: "too" }, correct_answer: "B", explanation: "'so + adj + that': phim hay đến nỗi xem hai lần." },
      { question: "It was _____ a difficult test that nobody passed.", options: { A: "so", B: "such", C: "very", D: "too" }, correct_answer: "B", explanation: "'such + a/an + adj + N + that': bài thi khó đến nỗi." },
      { question: "She spoke so _____ that nobody could understand her.", options: { A: "fast", B: "fastly", C: "faster", D: "fastest" }, correct_answer: "A", explanation: "'so + adv + that'. 'fast' vừa là adj vừa là adv." },
      { question: "He is _____ a kind person that everyone likes him.", options: { A: "so", B: "such", C: "very", D: "too" }, correct_answer: "B", explanation: "'such + a/an + adj + N + that': anh ấy tốt bụng đến nỗi ai cũng thích." },
      { question: "The weather was so bad _____ we cancelled the trip.", options: { A: "so", B: "such", C: "that", D: "because" }, correct_answer: "C", explanation: "'so + adj + THAT + S + V': thời tiết xấu đến nỗi hủy chuyến." },
      { question: "She has _____ many books that she can't read them all.", options: { A: "so", B: "such", C: "too", D: "very" }, correct_answer: "A", explanation: "'so + many/much/few/little + N + that': có rất nhiều sách." },
      { question: "It was such _____ weather that we stayed indoors.", options: { A: "a bad", B: "bad", C: "badly", D: "a badly" }, correct_answer: "B", explanation: "'such + adj + N (không đếm được, không dùng a/an)': such bad weather." },
      { question: "The question was _____ difficult that no one could answer it.", options: { A: "such", B: "so", C: "very", D: "too" }, correct_answer: "B", explanation: "'so + adj + that': câu hỏi khó đến nỗi không ai trả lời được." },
      { question: "He drove so carelessly _____ he had an accident.", options: { A: "so", B: "such", C: "that", D: "because" }, correct_answer: "C", explanation: "'so + adv + THAT + S + V': lái bất cẩn đến nỗi gây tai nạn." },
      { question: "They were _____ tired that they fell asleep immediately.", options: { A: "such", B: "so", C: "very", D: "too" }, correct_answer: "B", explanation: "'so + adj + that': mệt đến nỗi ngủ ngay." },
      { question: "It was such a _____ day that we went to the beach.", options: { A: "beauty", B: "beautiful", C: "beautifully", D: "beautify" }, correct_answer: "B", explanation: "'such + a/an + ADJ + N': ngày đẹp đến nỗi đi biển." },
      { question: "There was so _____ noise that I couldn't concentrate.", options: { A: "many", B: "much", C: "a lot", D: "few" }, correct_answer: "B", explanation: "'so + much + N (không đếm được)': quá nhiều tiếng ồn." },
      { question: "The soup was so hot that I _____ eat it.", options: { A: "can", B: "could", C: "couldn't", D: "can't" }, correct_answer: "C", explanation: "Kết quả tiêu cực: 'so hot that I couldn't eat' (quá nóng không ăn được)." },
      { question: "She is _____ beautiful that everyone admires her.", options: { A: "such", B: "so", C: "too", D: "very" }, correct_answer: "B", explanation: "'so + adj + that': đẹp đến nỗi ai cũng ngưỡng mộ." },
      { question: "It was such an _____ book that I read it in one day.", options: { A: "interest", B: "interesting", C: "interested", D: "interestingly" }, correct_answer: "B", explanation: "'such + an + ADJ + N': sách thú vị đến nỗi đọc 1 ngày xong." },
      { question: "He ran so fast _____ he won the race easily.", options: { A: "so", B: "because", C: "that", D: "and" }, correct_answer: "C", explanation: "'so + adv + THAT': chạy nhanh đến nỗi thắng dễ dàng." },
      { question: "There were so _____ people that we couldn't find a seat.", options: { A: "much", B: "many", C: "lot", D: "few" }, correct_answer: "B", explanation: "'so + many + N (đếm được số nhiều)': quá nhiều người." },
      { question: "The coffee was _____ hot that I burned my tongue.", options: { A: "such", B: "so", C: "very", D: "too" }, correct_answer: "B", explanation: "'so + adj + that': cà phê nóng đến nỗi bỏng lưỡi." },
      { question: "She sang so beautifully that the audience _____ loudly.", options: { A: "booed", B: "clapped", C: "left", D: "slept" }, correct_answer: "B", explanation: "Kết quả tích cực: hát hay → khán giả vỗ tay." },
      { question: "It was _____ cold weather that the lake froze.", options: { A: "so", B: "such", C: "very", D: "too" }, correct_answer: "B", explanation: "'such + adj + N (không đếm được)': thời tiết lạnh đến nỗi hồ đóng băng." }
    ]
  },

  // =====================================================
  // 17. ADVERBIAL CLAUSES OF REASON
  // =====================================================
  {
    topicId: 'reason_clauses',
    questions: [
      { question: "She stayed home _____ she was sick.", options: { A: "although", B: "because", C: "so", D: "but" }, correct_answer: "B", explanation: "'because + mệnh đề': bởi vì cô ấy ốm." },
      { question: "_____ of the heavy rain, the match was cancelled.", options: { A: "Because", B: "Since", C: "Because of", D: "As" }, correct_answer: "C", explanation: "'Because of + N/V-ing': bởi vì mưa lớn." },
      { question: "_____ he was tired, he went to bed early.", options: { A: "Although", B: "Despite", C: "However", D: "Since" }, correct_answer: "D", explanation: "'Since + mệnh đề' = vì (nguyên nhân): vì anh ấy mệt." },
      { question: "She couldn't come to the party because of her _____.", options: { A: "ill", B: "illness", C: "sick", D: "sickness" }, correct_answer: "B", explanation: "'Because of + N': because of her illness (bệnh tật)." },
      { question: "_____ it was late, we decided to take a taxi.", options: { A: "Despite", B: "Although", C: "As", D: "However" }, correct_answer: "C", explanation: "'As + mệnh đề' = vì: vì muộn nên đi taxi." },
      { question: "He failed the exam _____ he didn't study.", options: { A: "although", B: "so", C: "because", D: "but" }, correct_answer: "C", explanation: "'because + mệnh đề': vì không học bài nên trượt." },
      { question: "Because of _____ late, she missed the bus.", options: { A: "get up", B: "getting up", C: "got up", D: "gets up" }, correct_answer: "B", explanation: "'Because of + V-ing': vì dậy muộn nên lỡ xe buýt." },
      { question: "They cancelled the picnic _____ the bad weather.", options: { A: "because", B: "because of", C: "since", D: "as" }, correct_answer: "B", explanation: "'because of + N (the bad weather)': vì thời tiết xấu." },
      { question: "_____ she loves animals, she became a vet.", options: { A: "Although", B: "Despite", C: "Because", D: "However" }, correct_answer: "C", explanation: "'Because + mệnh đề': vì yêu động vật nên trở thành bác sĩ thú y." },
      { question: "He wore a coat because it _____ cold.", options: { A: "is", B: "was", C: "were", D: "be" }, correct_answer: "B", explanation: "Quá khứ: vì trời lạnh nên mặc áo khoác (wore → was)." },
      { question: "Because of the _____, many flights were delayed.", options: { A: "foggy", B: "fog", C: "fogging", D: "fogged" }, correct_answer: "B", explanation: "'Because of + N (fog)': vì sương mù." },
      { question: "Since you are here, _____ help me with this.", options: { A: "why don't you", B: "although you", C: "despite you", D: "however you" }, correct_answer: "A", explanation: "'Since you are here, why don't you help' = vì bạn ở đây rồi, sao không giúp." },
      { question: "She was late because she _____ the bus.", options: { A: "catches", B: "caught", C: "missed", D: "misses" }, correct_answer: "C", explanation: "'because she missed the bus': vì cô ấy lỡ xe buýt." },
      { question: "_____ of his hard work, he was promoted.", options: { A: "Because", B: "Since", C: "As", D: "Because of" }, correct_answer: "D", explanation: "Trước danh từ 'his hard work' → dùng 'Because of'." },
      { question: "As/Since/Because can all be used to express _____.", options: { A: "result", B: "reason", C: "concession", D: "condition" }, correct_answer: "B", explanation: "As, Since, Because đều diễn tả nguyên nhân/lý do." },
      { question: "He couldn't sleep because of the _____ outside.", options: { A: "noisy", B: "noise", C: "noisily", D: "noising" }, correct_answer: "B", explanation: "'Because of + N (noun)': because of the noise." },
      { question: "_____ the road was icy, driving was dangerous.", options: { A: "Because of", B: "Because", C: "Despite", D: "In spite of" }, correct_answer: "B", explanation: "Trước mệnh đề (the road was icy) → dùng 'Because'." },
      { question: "She cried because she _____ the sad news.", options: { A: "hears", B: "hear", C: "heard", D: "hearing" }, correct_answer: "C", explanation: "Quá khứ: cô ấy khóc vì nghe tin buồn (heard)." },
      { question: "Because of _____ health, he retired early.", options: { A: "poor", B: "poorly", C: "poorness", D: "being poor" }, correct_answer: "A", explanation: "'Because of + adj + N': because of poor health (sức khỏe kém)." },
      { question: "_____ he was the best candidate, he got the job.", options: { A: "Although", B: "Despite", C: "Since", D: "However" }, correct_answer: "C", explanation: "'Since + mệnh đề' = vì: vì anh ấy là ứng viên tốt nhất." }
    ]
  }
];

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

/**
 * Lấy quiz từ ngân hàng offline theo topicId
 * Xáo trộn ngẫu nhiên và trả về bộ câu hỏi
 */
export function getOfflineQuiz(topicId: string, count: number = 20): QuizQuestion[] | null {
  const bank = QUIZ_BANK.find(b => b.topicId === topicId);
  if (!bank || bank.questions.length === 0) return null;

  // Xáo trộn ngẫu nhiên
  const shuffled = [...bank.questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Lấy quiz offline theo topicTitle (match với TOPICS)
 */
export function getOfflineQuizByTitle(topicTitle: string, count: number = 20): QuizQuestion[] | null {
  import('../types').then(({ TOPICS }) => {
    // Dynamic import for ESM compatibility
  });
  // Use topicId mapping from QUIZ_BANK directly
  const bank = QUIZ_BANK.find(b => {
    // Match by checking if the topicTitle contains the topicId keywords
    return b.topicId === topicTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
  });
  if (!bank) return null;
  return getOfflineQuiz(bank.topicId, count);
}

/**
 * Kiểm tra topic nào có quiz trong ngân hàng
 */
export function getAvailableQuizTopicIds(): string[] {
  return QUIZ_BANK.filter(b => b.questions.length > 0).map(b => b.topicId);
}

/**
 * Đếm tổng số câu hỏi trong toàn bộ ngân hàng
 */
export function getTotalQuizCount(): number {
  return QUIZ_BANK.reduce((sum, b) => sum + b.questions.length, 0);
}
