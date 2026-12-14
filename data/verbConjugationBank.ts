/**
 * NGÂN HÀNG BÀI TẬP CHIA DẠNG ĐÚNG CỦA ĐỘNG TỪ TRONG NGOẶC
 *
 * Mỗi câu gồm:
 *   sentence: câu có chỗ trống ___ và động từ gốc trong ngoặc
 *   verb: động từ nguyên mẫu
 *   correct_answer: dạng đúng cần điền
 *   sentence_vi: nghĩa tiếng Việt
 *   grammar_point: điểm ngữ pháp
 */

import { VerbConjugationExercise } from '../types';

interface TopicVerbBank {
    topicId: string;
    topicTitle: string;
    exercises: VerbConjugationExercise[];
}

export const VERB_CONJUGATION_BANK: TopicVerbBank[] = [
    {
        topicId: 'present_perfect',
        topicTitle: 'PRESENT PERFECT',
        exercises: [
            { sentence: "She ___ (live) in Hanoi since 2015.", verb: "live", correct_answer: "has lived", sentence_vi: "Cô ấy đã sống ở Hà Nội từ 2015.", grammar_point: "S + has/have + V3/ed + since + mốc thời gian" },
            { sentence: "They ___ (not finish) their homework yet.", verb: "finish", correct_answer: "haven't finished", sentence_vi: "Họ chưa hoàn thành bài tập.", grammar_point: "S + haven't/hasn't + V3/ed + yet" },
            { sentence: "I ___ (already / read) that book.", verb: "read", correct_answer: "have already read", sentence_vi: "Tôi đã đọc cuốn sách đó rồi.", grammar_point: "S + have/has + already + V3/ed" },
            { sentence: "___ you ever ___ (be) to Japan?", verb: "be", correct_answer: "Have ... been", sentence_vi: "Bạn đã từng đến Nhật chưa?", grammar_point: "Have/Has + S + ever + V3/ed ...?" },
            { sentence: "He ___ (just / arrive) at the airport.", verb: "arrive", correct_answer: "has just arrived", sentence_vi: "Anh ấy vừa mới đến sân bay.", grammar_point: "S + has/have + just + V3/ed" },
            { sentence: "We ___ (know) each other for 10 years.", verb: "know", correct_answer: "have known", sentence_vi: "Chúng tôi đã biết nhau 10 năm.", grammar_point: "S + have/has + V3/ed + for + khoảng thời gian" },
            { sentence: "She ___ (never / see) snow before.", verb: "see", correct_answer: "has never seen", sentence_vi: "Cô ấy chưa bao giờ nhìn thấy tuyết.", grammar_point: "S + has/have + never + V3/ed" },
            { sentence: "How long ___ you ___ (study) English?", verb: "study", correct_answer: "have ... studied", sentence_vi: "Bạn học tiếng Anh bao lâu rồi?", grammar_point: "How long + have/has + S + V3/ed?" },
        ]
    },
    {
        topicId: 'past_continuous',
        topicTitle: 'PAST CONTINUOUS',
        exercises: [
            { sentence: "I ___ (read) a book when she called me.", verb: "read", correct_answer: "was reading", sentence_vi: "Tôi đang đọc sách khi cô ấy gọi.", grammar_point: "S + was/were + V-ing + when + S + V2/ed" },
            { sentence: "They ___ (play) football at 5 p.m. yesterday.", verb: "play", correct_answer: "were playing", sentence_vi: "Họ đang chơi bóng đá lúc 5 giờ chiều qua.", grammar_point: "S + was/were + V-ing + thời điểm quá khứ" },
            { sentence: "While she ___ (cook), the phone rang.", verb: "cook", correct_answer: "was cooking", sentence_vi: "Trong khi cô ấy đang nấu ăn, điện thoại reo.", grammar_point: "While + S + was/were + V-ing, S + V2/ed" },
            { sentence: "He ___ (not sleep) when I came home.", verb: "sleep", correct_answer: "was not sleeping", sentence_vi: "Anh ấy không ngủ khi tôi về nhà.", grammar_point: "S + was/were + not + V-ing" },
            { sentence: "What ___ you ___ (do) at 8 o'clock last night?", verb: "do", correct_answer: "were ... doing", sentence_vi: "Bạn đang làm gì lúc 8 giờ tối qua?", grammar_point: "What + was/were + S + V-ing?" },
            { sentence: "It ___ (rain) heavily when we left.", verb: "rain", correct_answer: "was raining", sentence_vi: "Trời đang mưa to khi chúng tôi rời đi.", grammar_point: "S + was/were + V-ing + when + S + V2/ed" },
        ]
    },
    {
        topicId: 'wish_past_simple',
        topicTitle: 'WISH + PAST SIMPLE',
        exercises: [
            { sentence: "I wish I ___ (know) the answer.", verb: "know", correct_answer: "knew", sentence_vi: "Tôi ước tôi biết câu trả lời.", grammar_point: "S + wish + S + V2/ed (ước trái hiện tại)" },
            { sentence: "She wishes she ___ (can) speak French.", verb: "can", correct_answer: "could", sentence_vi: "Cô ấy ước có thể nói tiếng Pháp.", grammar_point: "S + wish + S + could + V" },
            { sentence: "I wish it ___ (not rain) so much.", verb: "rain", correct_answer: "didn't rain", sentence_vi: "Tôi ước trời không mưa nhiều thế.", grammar_point: "S + wish + S + didn't + V" },
            { sentence: "He wishes he ___ (have) more free time.", verb: "have", correct_answer: "had", sentence_vi: "Anh ấy ước có nhiều thời gian rảnh hơn.", grammar_point: "S + wish + S + V2/ed" },
            { sentence: "We wish we ___ (be) taller.", verb: "be", correct_answer: "were", sentence_vi: "Chúng tôi ước mình cao hơn.", grammar_point: "S + wish + S + were (be → were cho mọi ngôi)" },
            { sentence: "They wish they ___ (not live) so far from school.", verb: "live", correct_answer: "didn't live", sentence_vi: "Họ ước không sống xa trường thế.", grammar_point: "S + wish + S + didn't + V" },
        ]
    },
    {
        topicId: 'modal_verbs_conditional_1',
        topicTitle: 'MODAL VERBS IN FIRST CONDITIONAL SENTENCE',
        exercises: [
            { sentence: "If it ___ (rain) tomorrow, we will stay at home.", verb: "rain", correct_answer: "rains", sentence_vi: "Nếu mai trời mưa, chúng tôi sẽ ở nhà.", grammar_point: "If + S + V(s/es), S + will + V" },
            { sentence: "If you study hard, you ___ (pass) the exam.", verb: "pass", correct_answer: "will pass", sentence_vi: "Nếu bạn học chăm, bạn sẽ đậu.", grammar_point: "If + S + V, S + will + V" },
            { sentence: "She ___ (not come) if you don't invite her.", verb: "come", correct_answer: "won't come", sentence_vi: "Cô ấy sẽ không đến nếu bạn không mời.", grammar_point: "S + won't + V + if + S + don't/doesn't + V" },
            { sentence: "If he ___ (not hurry), he may miss the bus.", verb: "hurry", correct_answer: "doesn't hurry", sentence_vi: "Nếu anh ấy không nhanh, có thể lỡ xe buýt.", grammar_point: "If + S + doesn't + V, S + may + V" },
            { sentence: "You should see a doctor if you ___ (feel) sick.", verb: "feel", correct_answer: "feel", sentence_vi: "Bạn nên gặp bác sĩ nếu bạn bệnh.", grammar_point: "S + should + V + if + S + V" },
            { sentence: "If we ___ (have) time, we can visit the museum.", verb: "have", correct_answer: "have", sentence_vi: "Nếu có thời gian, chúng ta có thể thăm bảo tàng.", grammar_point: "If + S + V, S + can + V" },
        ]
    },
    {
        topicId: 'reported_speech_yes_no',
        topicTitle: 'YES-NO QUESTIONS IN REPORTED SPEECH',
        exercises: [
            { sentence: "She asked me if I ___ (like) pop music.", verb: "like", correct_answer: "liked", sentence_vi: "Cô ấy hỏi tôi có thích nhạc pop không.", grammar_point: "S + asked + if + S + V2/ed (lùi thì)" },
            { sentence: "He wanted to know whether she ___ (can) come.", verb: "can", correct_answer: "could", sentence_vi: "Anh ấy muốn biết liệu cô ấy có thể đến không.", grammar_point: "S + wanted to know + whether + S + V(lùi thì)" },
            { sentence: "They asked us if we ___ (finish) the project.", verb: "finish", correct_answer: "had finished", sentence_vi: "Họ hỏi chúng tôi đã xong dự án chưa.", grammar_point: "Lùi từ HTHT → QKHT: have V3 → had V3" },
            { sentence: "Mom asked me if I ___ (do) my homework.", verb: "do", correct_answer: "had done", sentence_vi: "Mẹ hỏi tôi đã làm bài tập chưa.", grammar_point: "Lùi thì: did → had done" },
            { sentence: "The teacher asked if we ___ (understand) the lesson.", verb: "understand", correct_answer: "understood", sentence_vi: "Giáo viên hỏi chúng tôi có hiểu bài không.", grammar_point: "Lùi từ HTĐ → QKĐ" },
        ]
    },
    {
        topicId: 'relative_pronouns',
        topicTitle: 'RELATIVE PRONOUNS (Đại từ quan hệ)',
        exercises: [
            { sentence: "The girl who ___ (sit) next to me is very friendly.", verb: "sit", correct_answer: "sits", sentence_vi: "Cô gái ngồi cạnh tôi rất thân thiện.", grammar_point: "who + V(s/es) — chia theo chủ ngữ trong mệnh đề" },
            { sentence: "The book which I ___ (borrow) is interesting.", verb: "borrow", correct_answer: "borrowed", sentence_vi: "Cuốn sách tôi mượn rất hay.", grammar_point: "which + S + V2/ed (hành động quá khứ)" },
            { sentence: "The man whose car ___ (be) stolen reported to the police.", verb: "be", correct_answer: "was", sentence_vi: "Người đàn ông bị mất xe đã báo cảnh sát.", grammar_point: "whose + N + V (chia theo ngữ cảnh)" },
            { sentence: "This is the house that my grandfather ___ (build).", verb: "build", correct_answer: "built", sentence_vi: "Đây là ngôi nhà ông tôi xây.", grammar_point: "that + S + V2/ed" },
            { sentence: "The students who ___ (study) hard will pass the exam.", verb: "study", correct_answer: "study", sentence_vi: "Học sinh nào học chăm sẽ đậu.", grammar_point: "who + V (HTĐ — sự thật chung)" },
        ]
    },
    {
        topicId: 'concession_clauses',
        topicTitle: 'Adverbial clauses of concession',
        exercises: [
            { sentence: "Although he ___ (be) tired, he kept working.", verb: "be", correct_answer: "was", sentence_vi: "Dù mệt, anh ấy vẫn tiếp tục làm việc.", grammar_point: "Although + S + V2/ed, S + V2/ed" },
            { sentence: "Even though the exam ___ (be) difficult, she passed.", verb: "be", correct_answer: "was", sentence_vi: "Dù bài thi khó, cô ấy vẫn đậu.", grammar_point: "Even though + S + V, S + V" },
            { sentence: "Although she ___ (not study) hard, she passed.", verb: "study", correct_answer: "didn't study", sentence_vi: "Dù không học chăm, cô ấy vẫn đậu.", grammar_point: "Although + S + didn't + V, S + V2/ed" },
            { sentence: "Though he ___ (be) young, he is very responsible.", verb: "be", correct_answer: "is", sentence_vi: "Dù còn trẻ, anh ấy rất có trách nhiệm.", grammar_point: "Though + S + V (HTĐ), S + V (HTĐ)" },
        ]
    },
    {
        topicId: 'result_clauses',
        topicTitle: 'Adverbial clauses of results',
        exercises: [
            { sentence: "The movie was so boring that I ___ (fall) asleep.", verb: "fall", correct_answer: "fell", sentence_vi: "Phim chán đến nỗi tôi ngủ thiếp đi.", grammar_point: "so + adj + that + S + V2/ed" },
            { sentence: "She spoke so fast that nobody ___ (can) understand her.", verb: "can", correct_answer: "could", sentence_vi: "Cô ấy nói nhanh đến nỗi không ai hiểu.", grammar_point: "so + adv + that + S + V(lùi thì)" },
            { sentence: "It was such a difficult question that no one ___ (can) answer it.", verb: "can", correct_answer: "could", sentence_vi: "Câu hỏi khó đến nỗi không ai trả lời được.", grammar_point: "such + a/an + adj + N + that + S + V" },
            { sentence: "The food was so delicious that we ___ (order) more.", verb: "order", correct_answer: "ordered", sentence_vi: "Đồ ăn ngon đến nỗi chúng tôi gọi thêm.", grammar_point: "so + adj + that + S + V2/ed" },
            { sentence: "He ___ (be) so tired that he fell asleep immediately.", verb: "be", correct_answer: "was", sentence_vi: "Anh ấy mệt đến nỗi ngủ thiếp đi ngay.", grammar_point: "S + was/were + so + adj + that + S + V2/ed" },
        ]
    },
    {
        topicId: 'reason_clauses',
        topicTitle: 'Adverbial clauses of reason',
        exercises: [
            { sentence: "Because he ___ (get) up late, he missed the bus.", verb: "get", correct_answer: "got", sentence_vi: "Vì dậy muộn nên anh ấy lỡ xe buýt.", grammar_point: "Because + S + V2/ed, S + V2/ed" },
            { sentence: "Since it ___ (rain) heavily, we stayed at home.", verb: "rain", correct_answer: "rained", sentence_vi: "Vì trời mưa to, chúng tôi ở nhà.", grammar_point: "Since + S + V2/ed, S + V2/ed" },
            { sentence: "As she ___ (be) ill, she didn't go to school.", verb: "be", correct_answer: "was", sentence_vi: "Vì bị ốm, cô ấy không đi học.", grammar_point: "As + S + V2/ed, S + V2/ed" },
            { sentence: "Because the traffic ___ (be) heavy, we arrived late.", verb: "be", correct_answer: "was", sentence_vi: "Vì kẹt xe, chúng tôi đến muộn.", grammar_point: "Because + S + V, S + V" },
        ]
    },
    {
        topicId: 'double_comparatives',
        topicTitle: 'DOUBLE COMPARATIVES',
        exercises: [
            { sentence: "The harder you ___ (study), the better marks you get.", verb: "study", correct_answer: "study", sentence_vi: "Bạn càng học chăm, điểm càng tốt.", grammar_point: "The + comparative + S + V, the + comparative + S + V" },
            { sentence: "The more she ___ (practice), the more fluently she speaks.", verb: "practice", correct_answer: "practices", sentence_vi: "Cô ấy càng luyện, nói càng trôi chảy.", grammar_point: "The more + S + V(s/es), the more + adv + S + V" },
            { sentence: "The older he ___ (get), the wiser he becomes.", verb: "get", correct_answer: "gets", sentence_vi: "Ông ấy càng già càng khôn ngoan.", grammar_point: "The + comparative + S + V(s/es), the + comparative + S + V" },
            { sentence: "The less he ___ (eat), the thinner he gets.", verb: "eat", correct_answer: "eats", sentence_vi: "Anh ấy càng ăn ít càng gầy.", grammar_point: "The less + S + V(s/es), the + comparative + S + V" },
        ]
    },
    {
        topicId: 'question_words_to_infinitive',
        topicTitle: 'QUESTION WORDS BEFORE + TO INFINITIVE',
        exercises: [
            { sentence: "I don't know what ___ (wear) to the party.", verb: "wear", correct_answer: "to wear", sentence_vi: "Tôi không biết mặc gì đến bữa tiệc.", grammar_point: "what + to V" },
            { sentence: "She asked me how ___ (get) to the station.", verb: "get", correct_answer: "to get", sentence_vi: "Cô ấy hỏi tôi cách đến ga tàu.", grammar_point: "how + to V" },
            { sentence: "They haven't decided where ___ (go) for holiday.", verb: "go", correct_answer: "to go", sentence_vi: "Họ chưa quyết định đi đâu vào kỳ nghỉ.", grammar_point: "where + to V" },
            { sentence: "Can you tell me when ___ (start) the exam?", verb: "start", correct_answer: "to start", sentence_vi: "Bạn cho tôi biết khi nào bắt đầu bài thi?", grammar_point: "when + to V" },
            { sentence: "He showed us how ___ (use) the computer.", verb: "use", correct_answer: "to use", sentence_vi: "Anh ấy chỉ chúng tôi cách dùng máy tính.", grammar_point: "how + to V" },
            { sentence: "We are not sure which book ___ (choose).", verb: "choose", correct_answer: "to choose", sentence_vi: "Chúng tôi không chắc chọn cuốn nào.", grammar_point: "which + N + to V" },
        ]
    },
    {
        topicId: 'phrasal_verbs',
        topicTitle: 'PHRASAL VERBS',
        exercises: [
            { sentence: "Please ___ (turn off) the lights before you leave.", verb: "turn off", correct_answer: "turn off", sentence_vi: "Vui lòng tắt đèn trước khi rời đi.", grammar_point: "turn off = tắt (thiết bị)" },
            { sentence: "She ___ (look after) her younger sister every day.", verb: "look after", correct_answer: "looks after", sentence_vi: "Cô ấy chăm sóc em gái mỗi ngày.", grammar_point: "look after = chăm sóc (chia HTĐ ngôi 3)" },
            { sentence: "He ___ (give up) smoking two years ago.", verb: "give up", correct_answer: "gave up", sentence_vi: "Anh ấy bỏ hút thuốc hai năm trước.", grammar_point: "give up = từ bỏ (chia QKĐ)" },
            { sentence: "I ___ (look forward to) meeting you next week.", verb: "look forward to", correct_answer: "look forward to", sentence_vi: "Tôi mong được gặp bạn tuần tới.", grammar_point: "look forward to + V-ing = mong đợi" },
            { sentence: "They ___ (turn on) the air conditioner because it was hot.", verb: "turn on", correct_answer: "turned on", sentence_vi: "Họ bật điều hòa vì trời nóng.", grammar_point: "turn on = bật (chia QKĐ)" },
            { sentence: "She ___ (put on) her coat and went out.", verb: "put on", correct_answer: "put on", sentence_vi: "Cô ấy mặc áo khoác và đi ra ngoài.", grammar_point: "put on = mặc vào (put-put-put)" },
        ]
    },
    {
        topicId: 'verbs_to_infinitive',
        topicTitle: 'VERBS + TO INFINITIVE',
        exercises: [
            { sentence: "She wants ___ (buy) a new dress for the party.", verb: "buy", correct_answer: "to buy", sentence_vi: "Cô ấy muốn mua váy mới cho bữa tiệc.", grammar_point: "want + to V" },
            { sentence: "They decided ___ (move) to a bigger house.", verb: "move", correct_answer: "to move", sentence_vi: "Họ quyết định chuyển đến nhà lớn hơn.", grammar_point: "decide + to V" },
            { sentence: "He promised ___ (help) me with my homework.", verb: "help", correct_answer: "to help", sentence_vi: "Anh ấy hứa giúp tôi làm bài tập.", grammar_point: "promise + to V" },
            { sentence: "I hope ___ (travel) around the world one day.", verb: "travel", correct_answer: "to travel", sentence_vi: "Tôi hy vọng du lịch vòng quanh thế giới.", grammar_point: "hope + to V" },
            { sentence: "The teacher asked us ___ (do) the exercises.", verb: "do", correct_answer: "to do", sentence_vi: "Giáo viên yêu cầu chúng tôi làm bài tập.", grammar_point: "ask + O + to V" },
            { sentence: "She refused ___ (lend) him any money.", verb: "lend", correct_answer: "to lend", sentence_vi: "Cô ấy từ chối cho anh ấy mượn tiền.", grammar_point: "refuse + to V" },
        ]
    },
    {
        topicId: 'verbs_v_ing',
        topicTitle: 'VERBS + V_ING',
        exercises: [
            { sentence: "She enjoys ___ (read) books in her free time.", verb: "read", correct_answer: "reading", sentence_vi: "Cô ấy thích đọc sách lúc rảnh.", grammar_point: "enjoy + V-ing" },
            { sentence: "I avoid ___ (eat) too much sugar.", verb: "eat", correct_answer: "eating", sentence_vi: "Tôi tránh ăn quá nhiều đường.", grammar_point: "avoid + V-ing" },
            { sentence: "They finished ___ (do) the project yesterday.", verb: "do", correct_answer: "doing", sentence_vi: "Họ hoàn thành dự án hôm qua.", grammar_point: "finish + V-ing" },
            { sentence: "We keep ___ (practice) English every day.", verb: "practice", correct_answer: "practicing", sentence_vi: "Chúng tôi tiếp tục luyện tiếng Anh mỗi ngày.", grammar_point: "keep + V-ing" },
            { sentence: "He denied ___ (break) the vase.", verb: "break", correct_answer: "breaking", sentence_vi: "Anh ấy phủ nhận đã làm vỡ bình hoa.", grammar_point: "deny + V-ing" },
            { sentence: "She suggested ___ (go) to the park this afternoon.", verb: "go", correct_answer: "going", sentence_vi: "Cô ấy đề nghị đi công viên chiều nay.", grammar_point: "suggest + V-ing" },
        ]
    },
    {
        topicId: 'defining_relative_clauses',
        topicTitle: 'DEFINING RELATIVE CLAUSES (Mệnh đề quan hệ xác định)',
        exercises: [
            { sentence: "The woman who ___ (live) next door is a doctor.", verb: "live", correct_answer: "lives", sentence_vi: "Người phụ nữ sống cạnh nhà là bác sĩ.", grammar_point: "who + V(s/es) — mệnh đề xác định" },
            { sentence: "The cake which she ___ (make) was delicious.", verb: "make", correct_answer: "made", sentence_vi: "Chiếc bánh cô ấy làm rất ngon.", grammar_point: "which + S + V2/ed" },
            { sentence: "I know the boy whose father ___ (work) at the hospital.", verb: "work", correct_answer: "works", sentence_vi: "Tôi biết cậu bé mà bố làm ở bệnh viện.", grammar_point: "whose + N + V(s/es)" },
            { sentence: "The hotel that we ___ (stay) at was very comfortable.", verb: "stay", correct_answer: "stayed", sentence_vi: "Khách sạn chúng tôi ở rất thoải mái.", grammar_point: "that + S + V2/ed" },
            { sentence: "The people who ___ (come) to the party had a great time.", verb: "come", correct_answer: "came", sentence_vi: "Những người đến bữa tiệc đã rất vui.", grammar_point: "who + V2/ed (QKĐ)" },
        ]
    },
    {
        topicId: 'non_defining_relative_clauses',
        topicTitle: 'Non-defining relative clauses (Mệnh đề quan hệ không xác định)',
        exercises: [
            { sentence: "My brother, who ___ (live) in London, is a teacher.", verb: "live", correct_answer: "lives", sentence_vi: "Anh trai tôi, người sống ở London, là giáo viên.", grammar_point: "who + V(s/es) — mệnh đề không xác định (có dấu phẩy)" },
            { sentence: "Ha Long Bay, which ___ (be) in Vietnam, is very beautiful.", verb: "be", correct_answer: "is", sentence_vi: "Vịnh Hạ Long, ở Việt Nam, rất đẹp.", grammar_point: "which + V — bổ sung thông tin cho danh từ riêng" },
            { sentence: "My mother, who ___ (cook) very well, made dinner for us.", verb: "cook", correct_answer: "cooks", sentence_vi: "Mẹ tôi, người nấu ăn rất giỏi, đã nấu bữa tối.", grammar_point: "who + V(s/es) — thông tin bổ sung" },
            { sentence: "The Mekong River, which ___ (flow) through Vietnam, is very long.", verb: "flow", correct_answer: "flows", sentence_vi: "Sông Mê Kông, chảy qua Việt Nam, rất dài.", grammar_point: "which + V(s/es) — sự thật tự nhiên" },
            { sentence: "Mr. Tan, whom we ___ (meet) yesterday, is a famous writer.", verb: "meet", correct_answer: "met", sentence_vi: "Ông Tân, người chúng tôi gặp hôm qua, là nhà văn nổi tiếng.", grammar_point: "whom + S + V2/ed — tân ngữ" },
        ]
    },
    {
        topicId: 'suggest_advise_recommend',
        topicTitle: 'Suggest/ advise/ recommend + V-ing/ a clause with should',
        exercises: [
            { sentence: "I suggest ___ (go) to the cinema tonight.", verb: "go", correct_answer: "going", sentence_vi: "Tôi đề nghị đi xem phim tối nay.", grammar_point: "suggest + V-ing" },
            { sentence: "The doctor advised him ___ (take) more rest.", verb: "take", correct_answer: "to take", sentence_vi: "Bác sĩ khuyên anh ấy nghỉ ngơi nhiều hơn.", grammar_point: "advise + O + to V" },
            { sentence: "She recommended ___ (visit) the museum.", verb: "visit", correct_answer: "visiting", sentence_vi: "Cô ấy gợi ý đi thăm bảo tàng.", grammar_point: "recommend + V-ing" },
            { sentence: "He suggested that we ___ (should / try) the local food.", verb: "try", correct_answer: "should try", sentence_vi: "Anh ấy đề nghị chúng tôi nên thử đồ ăn địa phương.", grammar_point: "suggest + that + S + should + V" },
            { sentence: "The teacher advised us ___ (not use) phones in class.", verb: "use", correct_answer: "not to use", sentence_vi: "Giáo viên khuyên chúng tôi không dùng điện thoại trong lớp.", grammar_point: "advise + O + not to V" },
            { sentence: "I recommend ___ (read) this book.", verb: "read", correct_answer: "reading", sentence_vi: "Tôi giới thiệu đọc cuốn sách này.", grammar_point: "recommend + V-ing" },
        ]
    },
];

/** Lấy bài tập ngẫu nhiên theo topicId */
export function getVerbExercises(topicId: string, count: number = 10): VerbConjugationExercise[] | null {
    const bank = VERB_CONJUGATION_BANK.find(b => b.topicId === topicId);
    if (!bank || bank.exercises.length === 0) return null;
    const shuffled = [...bank.exercises].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
}

/** Danh sách topicId có bài tập */
export function getAvailableVerbTopicIds(): string[] {
    return VERB_CONJUGATION_BANK.filter(b => b.exercises.length > 0).map(b => b.topicId);
}

/** Đếm số câu theo topicId */
export function countVerbExercises(topicId: string): number {
    const bank = VERB_CONJUGATION_BANK.find(b => b.topicId === topicId);
    return bank?.exercises.length ?? 0;
}
