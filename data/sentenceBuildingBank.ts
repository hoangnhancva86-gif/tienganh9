/**
 * =============================================================
 * NGÂN HÀNG BÀI TẬP VIẾT CÂU HOÀN CHỈNH TỪ TỪ CHO SẴN
 * =============================================================
 *
 * HƯỚNG DẪN THÊM CÂU MỚI:
 *
 * 1. Tìm chủ điểm (topic) bạn muốn thêm câu.
 * 2. Thêm câu mới vào mảng exercises, theo mẫu:
 *    {
 *      words: "từ 1 / từ 2 / từ 3 / ...",
 *      correct_answer: "Câu hoàn chỉnh đúng ngữ pháp.",
 *      correct_answer_vi: "Nghĩa tiếng Việt",
 *      grammar_point: "Điểm ngữ pháp áp dụng"
 *    }
 *
 * 3. Dùng dấu " / " để ngăn cách các từ/cụm từ.
 * 4. correct_answer phải có dấu câu cuối (. ! ?)
 *
 * =============================================================
 */

import { SentenceBuildingExercise } from '../types';

interface TopicBuildingBank {
    topicId: string;
    topicTitle: string;
    exercises: SentenceBuildingExercise[];
}

export const SENTENCE_BUILDING_BANK: TopicBuildingBank[] = [

    // =====================================================
    // CHỦ ĐIỂM: PRESENT PERFECT
    // =====================================================
    {
        topicId: 'present_perfect',
        topicTitle: 'PRESENT PERFECT',
        exercises: [
            {
                words: "She / learn / English / for / 3 years",
                correct_answer: "She has learned English for 3 years.",
                correct_answer_vi: "Cô ấy đã học tiếng Anh được 3 năm.",
                grammar_point: "S + has/have + V3/ed + for + khoảng thời gian"
            },
            {
                words: "They / not visit / Ho Chi Minh City / since / 2020",
                correct_answer: "They have not visited Ho Chi Minh City since 2020.",
                correct_answer_vi: "Họ chưa thăm TP.HCM kể từ 2020.",
                grammar_point: "S + have/has + not + V3/ed + since + mốc thời gian"
            },
            {
                words: "How long / you / live / in this city / ?",
                correct_answer: "How long have you lived in this city?",
                correct_answer_vi: "Bạn đã sống ở thành phố này bao lâu rồi?",
                grammar_point: "How long + have/has + S + V3/ed ...?"
            },
            {
                words: "I / already / finish / my homework",
                correct_answer: "I have already finished my homework.",
                correct_answer_vi: "Tôi đã hoàn thành bài tập rồi.",
                grammar_point: "S + have/has + already + V3/ed (diễn tả hành động đã hoàn thành)"
            },
            {
                words: "He / never / be / to Japan / before",
                correct_answer: "He has never been to Japan before.",
                correct_answer_vi: "Anh ấy chưa từng đến Nhật Bản trước đây.",
                grammar_point: "S + have/has + never + V3/ed + before"
            },
            {
                words: "We / just / arrive / at the airport",
                correct_answer: "We have just arrived at the airport.",
                correct_answer_vi: "Chúng tôi vừa mới đến sân bay.",
                grammar_point: "S + have/has + just + V3/ed (hành động vừa mới xảy ra)"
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
                words: "I / wish / I / can / speak / French",
                correct_answer: "I wish I could speak French.",
                correct_answer_vi: "Tôi ước tôi có thể nói tiếng Pháp.",
                grammar_point: "S + wish + S + could + V (ước về khả năng ở hiện tại)"
            },
            {
                words: "She / wish / she / have / more free time",
                correct_answer: "She wishes she had more free time.",
                correct_answer_vi: "Cô ấy ước cô ấy có nhiều thời gian rảnh hơn.",
                grammar_point: "S + wish(es) + S + V2/ed (ước trái với hiện tại)"
            },
            {
                words: "They / wish / it / not rain / so much",
                correct_answer: "They wish it didn't rain so much.",
                correct_answer_vi: "Họ ước trời không mưa nhiều thế.",
                grammar_point: "S + wish + S + didn't + V (ước phủ định)"
            },
            {
                words: "We / wish / we / know / the answer",
                correct_answer: "We wish we knew the answer.",
                correct_answer_vi: "Chúng tôi ước mình biết câu trả lời.",
                grammar_point: "S + wish + S + V2/ed (know → knew)"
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
                words: "The harder / you study / the better / marks / you get",
                correct_answer: "The harder you study, the better marks you get.",
                correct_answer_vi: "Bạn càng học chăm, bạn càng được điểm tốt.",
                grammar_point: "The + comparative + S + V, the + comparative + S + V"
            },
            {
                words: "The more / she practices / the more fluently / she speaks",
                correct_answer: "The more she practices, the more fluently she speaks.",
                correct_answer_vi: "Cô ấy càng luyện tập nhiều, cô ấy nói càng trôi chảy.",
                grammar_point: "The more + S + V, the more + adv + S + V"
            },
            {
                words: "The older / he gets / the wiser / he becomes",
                correct_answer: "The older he gets, the wiser he becomes.",
                correct_answer_vi: "Ông ấy càng già, ông ấy càng khôn ngoan.",
                grammar_point: "The + comparative adj + S + V, the + comparative adj + S + V"
            },
            {
                words: "The cheaper / the hotel / be / the worse / the service / be",
                correct_answer: "The cheaper the hotel is, the worse the service is.",
                correct_answer_vi: "Khách sạn càng rẻ, dịch vụ càng tệ.",
                grammar_point: "The + comparative + S + V, the + comparative + S + V"
            },
            {
                words: "The more / books / you read / the more / knowledge / you gain",
                correct_answer: "The more books you read, the more knowledge you gain.",
                correct_answer_vi: "Bạn càng đọc nhiều sách, bạn càng thu được nhiều kiến thức.",
                grammar_point: "The more + N + S + V, the more + N + S + V"
            },
            {
                words: "The faster / you drive / the more dangerous / it becomes",
                correct_answer: "The faster you drive, the more dangerous it becomes.",
                correct_answer_vi: "Bạn càng lái nhanh, càng nguy hiểm.",
                grammar_point: "The + comparative + S + V, the more + adj + S + V"
            },
            {
                words: "The sooner / we leave / the earlier / we arrive",
                correct_answer: "The sooner we leave, the earlier we arrive.",
                correct_answer_vi: "Chúng ta càng đi sớm, chúng ta càng đến sớm.",
                grammar_point: "The + comparative + S + V, the + comparative + S + V"
            },
            {
                words: "The less / he eats / the thinner / he gets",
                correct_answer: "The less he eats, the thinner he gets.",
                correct_answer_vi: "Anh ấy càng ăn ít, anh ấy càng gầy.",
                grammar_point: "The less + S + V, the + comparative + S + V"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: CONCESSION CLAUSES
    // =====================================================
    {
        topicId: 'concession_clauses',
        topicTitle: 'Adverbial clauses of concession',
        exercises: [
            {
                words: "Although / he / be / tired / he / keep / working",
                correct_answer: "Although he was tired, he kept working.",
                correct_answer_vi: "Mặc dù anh ấy mệt, anh ấy vẫn tiếp tục làm việc.",
                grammar_point: "Although + S + V (mệnh đề nhượng bộ), S + V"
            },
            {
                words: "In spite of / the rain / they / go / for a walk",
                correct_answer: "In spite of the rain, they went for a walk.",
                correct_answer_vi: "Bất chấp trời mưa, họ vẫn đi dạo.",
                grammar_point: "In spite of + N/V-ing, S + V"
            },
            {
                words: "Despite / be / very busy / she / help / me",
                correct_answer: "Despite being very busy, she helped me.",
                correct_answer_vi: "Dù rất bận, cô ấy vẫn giúp tôi.",
                grammar_point: "Despite + V-ing, S + V"
            },
            {
                words: "Even though / the exam / be / difficult / many students / pass / it",
                correct_answer: "Even though the exam was difficult, many students passed it.",
                correct_answer_vi: "Mặc dù bài thi khó, nhiều học sinh vẫn đậu.",
                grammar_point: "Even though + S + V, S + V (tương tự Although)"
            },
            {
                words: "Although / she / not study / hard / she / pass / the test",
                correct_answer: "Although she didn't study hard, she passed the test.",
                correct_answer_vi: "Mặc dù cô ấy không học chăm, cô ấy vẫn đậu bài kiểm tra.",
                grammar_point: "Although + S + didn't V, S + V2/ed"
            },
            {
                words: "Despite / the noise / he / can / concentrate / on his work",
                correct_answer: "Despite the noise, he could concentrate on his work.",
                correct_answer_vi: "Bất chấp tiếng ồn, anh ấy vẫn tập trung vào công việc.",
                grammar_point: "Despite + N, S + V"
            },
            {
                words: "In spite of / have / a headache / she / go / to school",
                correct_answer: "In spite of having a headache, she went to school.",
                correct_answer_vi: "Dù bị đau đầu, cô ấy vẫn đi học.",
                grammar_point: "In spite of + V-ing, S + V"
            },
            {
                words: "Though / he / be / young / he / be / very responsible",
                correct_answer: "Though he is young, he is very responsible.",
                correct_answer_vi: "Dù còn trẻ, anh ấy rất có trách nhiệm.",
                grammar_point: "Though + S + V, S + V (= Although)"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: RESULT CLAUSES
    // =====================================================
    {
        topicId: 'result_clauses',
        topicTitle: 'Adverbial clauses of results',
        exercises: [
            {
                words: "The movie / be / so / boring / that / I / fall asleep",
                correct_answer: "The movie was so boring that I fell asleep.",
                correct_answer_vi: "Bộ phim quá chán đến nỗi tôi ngủ thiếp đi.",
                grammar_point: "S + be + so + adj + that + S + V"
            },
            {
                words: "It / be / such / a beautiful day / that / we / go / to the beach",
                correct_answer: "It was such a beautiful day that we went to the beach.",
                correct_answer_vi: "Đó là một ngày đẹp đến nỗi chúng tôi đi biển.",
                grammar_point: "It + be + such + (a/an) + adj + N + that + S + V"
            },
            {
                words: "She / speak / so / fast / that / nobody / can / understand / her",
                correct_answer: "She spoke so fast that nobody could understand her.",
                correct_answer_vi: "Cô ấy nói nhanh đến nỗi không ai hiểu được.",
                grammar_point: "S + V + so + adv + that + S + V"
            },
            {
                words: "He / have / so / many / books / that / he / need / a bigger shelf",
                correct_answer: "He has so many books that he needs a bigger shelf.",
                correct_answer_vi: "Anh ấy có nhiều sách đến nỗi cần kệ lớn hơn.",
                grammar_point: "S + V + so + many/much + N + that + S + V"
            },
            {
                words: "The food / be / so / delicious / that / we / order / more",
                correct_answer: "The food was so delicious that we ordered more.",
                correct_answer_vi: "Đồ ăn ngon đến nỗi chúng tôi gọi thêm.",
                grammar_point: "S + be + so + adj + that + S + V"
            },
            {
                words: "It / be / such / a difficult question / that / no one / can / answer / it",
                correct_answer: "It was such a difficult question that no one could answer it.",
                correct_answer_vi: "Đó là câu hỏi khó đến nỗi không ai trả lời được.",
                grammar_point: "It + be + such + a/an + adj + N + that + S + V"
            },
            {
                words: "She / be / so / tired / that / she / fall asleep / immediately",
                correct_answer: "She was so tired that she fell asleep immediately.",
                correct_answer_vi: "Cô ấy mệt đến nỗi ngủ thiếp đi ngay.",
                grammar_point: "S + be + so + adj + that + S + V"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: REPORTED SPEECH (YES-NO)
    // =====================================================
    {
        topicId: 'reported_speech_yes_no',
        topicTitle: 'YES-NO QUESTIONS IN REPORTED SPEECH',
        exercises: [
            {
                words: "She / ask / me / if / I / like / pop music",
                correct_answer: "She asked me if I liked pop music.",
                correct_answer_vi: "Cô ấy hỏi tôi có thích nhạc pop không.",
                grammar_point: "S + asked + O + if/whether + S + V(lùi thì)"
            },
            {
                words: "He / want / to know / whether / she / can / come / to the party",
                correct_answer: "He wanted to know whether she could come to the party.",
                correct_answer_vi: "Anh ấy muốn biết liệu cô ấy có thể đến bữa tiệc không.",
                grammar_point: "S + wanted to know + whether + S + V(lùi thì)"
            },
            {
                words: "They / ask / us / if / we / finish / the project / yet",
                correct_answer: "They asked us if we had finished the project yet.",
                correct_answer_vi: "Họ hỏi chúng tôi đã hoàn thành dự án chưa.",
                grammar_point: "S + asked + O + if + S + had V3/ed (lùi từ HTHT sang QKHT)"
            },
            {
                words: "My mom / ask / me / if / I / do / my homework",
                correct_answer: "My mom asked me if I had done my homework.",
                correct_answer_vi: "Mẹ tôi hỏi tôi đã làm bài tập chưa.",
                grammar_point: "S + asked + O + if + S + had V3/ed"
            },
            {
                words: "He / ask / her / whether / she / want / to join / the club",
                correct_answer: "He asked her whether she wanted to join the club.",
                correct_answer_vi: "Anh ấy hỏi cô ấy có muốn tham gia câu lạc bộ không.",
                grammar_point: "S + asked + O + whether + S + V2/ed"
            },
            {
                words: "The teacher / ask / the students / if / they / understand / the lesson",
                correct_answer: "The teacher asked the students if they understood the lesson.",
                correct_answer_vi: "Giáo viên hỏi học sinh có hiểu bài không.",
                grammar_point: "S + asked + O + if + S + V2/ed (lùi từ HTĐ sang QKĐ)"
            },
            {
                words: "She / want / to know / if / I / be / go / to the concert",
                correct_answer: "She wanted to know if I was going to the concert.",
                correct_answer_vi: "Cô ấy muốn biết liệu tôi có đi xem hòa nhạc không.",
                grammar_point: "S + wanted to know + if + S + was/were + V-ing"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: REASON CLAUSES
    // =====================================================
    {
        topicId: 'reason_clauses',
        topicTitle: 'Adverbial clauses of reason',
        exercises: [
            {
                words: "Because / he / get up / late / he / miss / the bus",
                correct_answer: "Because he got up late, he missed the bus.",
                correct_answer_vi: "Vì anh ấy dậy muộn nên anh ấy lỡ xe buýt.",
                grammar_point: "Because + S + V, S + V (mệnh đề nguyên nhân)"
            },
            {
                words: "Since / it / rain / heavily / we / stay / at home",
                correct_answer: "Since it rained heavily, we stayed at home.",
                correct_answer_vi: "Vì trời mưa to nên chúng tôi ở nhà.",
                grammar_point: "Since + S + V, S + V (since = because)"
            },
            {
                words: "Because of / the bad weather / the match / be / cancel",
                correct_answer: "Because of the bad weather, the match was cancelled.",
                correct_answer_vi: "Vì thời tiết xấu, trận đấu bị hủy.",
                grammar_point: "Because of + N/V-ing, S + V (dùng cụm danh từ thay mệnh đề)"
            },
            {
                words: "As / she / be / ill / she / not go / to school / today",
                correct_answer: "As she was ill, she didn't go to school today.",
                correct_answer_vi: "Vì cô ấy bị ốm nên cô ấy không đi học hôm nay.",
                grammar_point: "As + S + V, S + V (as = because/since)"
            },
            {
                words: "Because / the traffic / be / heavy / we / arrive / late",
                correct_answer: "Because the traffic was heavy, we arrived late.",
                correct_answer_vi: "Vì giao thông đông đúc, chúng tôi đến muộn.",
                grammar_point: "Because + S + V, S + V"
            },
            {
                words: "Because of / his laziness / he / fail / the exam",
                correct_answer: "Because of his laziness, he failed the exam.",
                correct_answer_vi: "Vì sự lười biếng, anh ấy trượt kỳ thi.",
                grammar_point: "Because of + N, S + V"
            },
            {
                words: "Since / we / have / no money / we / can / not / buy / the ticket",
                correct_answer: "Since we had no money, we could not buy the ticket.",
                correct_answer_vi: "Vì chúng tôi không có tiền nên không thể mua vé.",
                grammar_point: "Since + S + V, S + V"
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
                words: "I / suggest / go / to the cinema / tonight",
                correct_answer: "I suggest going to the cinema tonight.",
                correct_answer_vi: "Tôi đề nghị đi xem phim tối nay.",
                grammar_point: "S + suggest + V-ing"
            },
            {
                words: "The doctor / advise / him / to take / more rest",
                correct_answer: "The doctor advised him to take more rest.",
                correct_answer_vi: "Bác sĩ khuyên anh ấy nghỉ ngơi nhiều hơn.",
                grammar_point: "S + advise + O + to V"
            },
            {
                words: "She / recommend / that / we / should / visit / the museum",
                correct_answer: "She recommended that we should visit the museum.",
                correct_answer_vi: "Cô ấy đề nghị rằng chúng tôi nên thăm bảo tàng.",
                grammar_point: "S + recommend + that + S + (should) + V"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: QUESTION WORDS + TO INFINITIVE
    // =====================================================
    {
        topicId: 'question_words_to_infinitive',
        topicTitle: 'QUESTION WORDS BEFORE + TO INFINITIVE',
        exercises: [
            {
                words: "I / not know / what / wear / to the party",
                correct_answer: "I don't know what to wear to the party.",
                correct_answer_vi: "Tôi không biết mặc gì đến bữa tiệc.",
                grammar_point: "S + V + what + to V (từ để hỏi + to V)"
            },
            {
                words: "She / ask / me / how / get / to the station",
                correct_answer: "She asked me how to get to the station.",
                correct_answer_vi: "Cô ấy hỏi tôi cách đến ga tàu.",
                grammar_point: "S + asked + O + how + to V"
            },
            {
                words: "They / not decide / where / go / for holiday",
                correct_answer: "They haven't decided where to go for holiday.",
                correct_answer_vi: "Họ chưa quyết định đi đâu vào kỳ nghỉ.",
                grammar_point: "S + have/has + not + V3 + where + to V"
            },
            {
                words: "Can / you / tell / me / when / start / the exam / ?",
                correct_answer: "Can you tell me when to start the exam?",
                correct_answer_vi: "Bạn có thể cho tôi biết khi nào bắt đầu bài thi không?",
                grammar_point: "Can you tell me + when + to V?"
            },
            {
                words: "He / show / us / how / use / the computer",
                correct_answer: "He showed us how to use the computer.",
                correct_answer_vi: "Anh ấy chỉ cho chúng tôi cách sử dụng máy tính.",
                grammar_point: "S + showed + O + how + to V"
            },
            {
                words: "We / not sure / which / book / choose",
                correct_answer: "We are not sure which book to choose.",
                correct_answer_vi: "Chúng tôi không chắc chọn cuốn sách nào.",
                grammar_point: "S + be + not sure + which + N + to V"
            },
            {
                words: "The teacher / explain / how / solve / this problem",
                correct_answer: "The teacher explained how to solve this problem.",
                correct_answer_vi: "Giáo viên giải thích cách giải bài toán này.",
                grammar_point: "S + V + how + to V"
            },
            {
                words: "I / wonder / whether / accept / the offer / or not",
                correct_answer: "I wonder whether to accept the offer or not.",
                correct_answer_vi: "Tôi băn khoăn có nên chấp nhận lời đề nghị hay không.",
                grammar_point: "S + wonder + whether + to V + or not"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: PHRASAL VERBS
    // =====================================================
    {
        topicId: 'phrasal_verbs',
        topicTitle: 'PHRASAL VERBS',
        exercises: [
            {
                words: "Please / turn off / the lights / before / you / leave",
                correct_answer: "Please turn off the lights before you leave.",
                correct_answer_vi: "Vui lòng tắt đèn trước khi bạn rời đi.",
                grammar_point: "turn off = tắt (thiết bị điện)"
            },
            {
                words: "She / look after / her / younger sister / every day",
                correct_answer: "She looks after her younger sister every day.",
                correct_answer_vi: "Cô ấy chăm sóc em gái mỗi ngày.",
                grammar_point: "look after = chăm sóc"
            },
            {
                words: "We / set up / a recycling project / at school / last month",
                correct_answer: "We set up a recycling project at school last month.",
                correct_answer_vi: "Chúng tôi thiết lập dự án tái chế ở trường tháng trước.",
                grammar_point: "set up = thiết lập, thành lập"
            },
            {
                words: "He / give up / smoking / two years ago",
                correct_answer: "He gave up smoking two years ago.",
                correct_answer_vi: "Anh ấy bỏ hút thuốc hai năm trước.",
                grammar_point: "give up + V-ing = từ bỏ"
            },
            {
                words: "I / look forward to / meet / you / next week",
                correct_answer: "I look forward to meeting you next week.",
                correct_answer_vi: "Tôi mong được gặp bạn tuần tới.",
                grammar_point: "look forward to + V-ing = mong đợi"
            },
            {
                words: "They / turn on / the air conditioner / because / it / be / hot",
                correct_answer: "They turned on the air conditioner because it was hot.",
                correct_answer_vi: "Họ bật điều hòa vì trời nóng.",
                grammar_point: "turn on = bật (thiết bị điện)"
            },
            {
                words: "She / put on / her coat / and / go out",
                correct_answer: "She put on her coat and went out.",
                correct_answer_vi: "Cô ấy mặc áo khoác và đi ra ngoài.",
                grammar_point: "put on = mặc vào; go out = đi ra ngoài"
            },
            {
                words: "The plane / take off / at / 6 o'clock / tomorrow morning",
                correct_answer: "The plane takes off at 6 o'clock tomorrow morning.",
                correct_answer_vi: "Máy bay cất cánh lúc 6 giờ sáng mai.",
                grammar_point: "take off = cất cánh"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: MODAL VERBS IN FIRST CONDITIONAL
    // =====================================================
    {
        topicId: 'modal_verbs_conditional_1',
        topicTitle: 'MODAL VERBS IN FIRST CONDITIONAL SENTENCE',
        exercises: [
            {
                words: "If / it / rain / tomorrow / we / will / stay / at home",
                correct_answer: "If it rains tomorrow, we will stay at home.",
                correct_answer_vi: "Nếu ngày mai trời mưa, chúng tôi sẽ ở nhà.",
                grammar_point: "If + S + V(s/es), S + will + V"
            },
            {
                words: "If / you / study / hard / you / can / pass / the exam",
                correct_answer: "If you study hard, you can pass the exam.",
                correct_answer_vi: "Nếu bạn học chăm, bạn có thể đậu kỳ thi.",
                grammar_point: "If + S + V, S + can + V"
            },
            {
                words: "You / should / see / a doctor / if / you / feel / sick",
                correct_answer: "You should see a doctor if you feel sick.",
                correct_answer_vi: "Bạn nên gặp bác sĩ nếu bạn cảm thấy bệnh.",
                grammar_point: "S + should + V + if + S + V"
            },
            {
                words: "If / she / not hurry / she / may / miss / the train",
                correct_answer: "If she doesn't hurry, she may miss the train.",
                correct_answer_vi: "Nếu cô ấy không nhanh lên, cô ấy có thể lỡ tàu.",
                grammar_point: "If + S + doesn't/don't + V, S + may + V"
            },
            {
                words: "We / might / go / swimming / if / the weather / be / nice",
                correct_answer: "We might go swimming if the weather is nice.",
                correct_answer_vi: "Chúng tôi có thể đi bơi nếu thời tiết đẹp.",
                grammar_point: "S + might + V + if + S + V(s/es)"
            },
            {
                words: "If / you / finish / your work / you / may / go out",
                correct_answer: "If you finish your work, you may go out.",
                correct_answer_vi: "Nếu bạn hoàn thành công việc, bạn có thể ra ngoài.",
                grammar_point: "If + S + V, S + may + V (cho phép)"
            },
            {
                words: "You / must / wear / a helmet / if / you / ride / a motorbike",
                correct_answer: "You must wear a helmet if you ride a motorbike.",
                correct_answer_vi: "Bạn phải đội mũ bảo hiểm nếu bạn đi xe máy.",
                grammar_point: "S + must + V + if + S + V (bắt buộc)"
            },
            {
                words: "If / he / save / enough money / he / will / buy / a new phone",
                correct_answer: "If he saves enough money, he will buy a new phone.",
                correct_answer_vi: "Nếu anh ấy tiết kiệm đủ tiền, anh ấy sẽ mua điện thoại mới.",
                grammar_point: "If + S + V(s/es), S + will + V"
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
                words: "I / read / a book / when / she / call / me",
                correct_answer: "I was reading a book when she called me.",
                correct_answer_vi: "Tôi đang đọc sách khi cô ấy gọi tôi.",
                grammar_point: "S + was/were + V-ing + when + S + V2/ed"
            },
            {
                words: "They / play / football / at 5 p.m. / yesterday",
                correct_answer: "They were playing football at 5 p.m. yesterday.",
                correct_answer_vi: "Họ đang chơi bóng đá lúc 5 giờ chiều hôm qua.",
                grammar_point: "S + was/were + V-ing + thời điểm cụ thể trong quá khứ"
            },
            {
                words: "While / she / cook / dinner / the phone / ring",
                correct_answer: "While she was cooking dinner, the phone rang.",
                correct_answer_vi: "Trong khi cô ấy đang nấu bữa tối, điện thoại reo.",
                grammar_point: "While + S + was/were + V-ing, S + V2/ed"
            },
            {
                words: "The children / not sleep / when / their parents / come home",
                correct_answer: "The children were not sleeping when their parents came home.",
                correct_answer_vi: "Bọn trẻ không ngủ khi bố mẹ về nhà.",
                grammar_point: "S + was/were + not + V-ing + when + S + V2/ed"
            },
            {
                words: "What / you / do / at 8 o'clock / last night / ?",
                correct_answer: "What were you doing at 8 o'clock last night?",
                correct_answer_vi: "Bạn đang làm gì lúc 8 giờ tối qua?",
                grammar_point: "What + was/were + S + V-ing + thời điểm quá khứ?"
            },
            {
                words: "While / I / walk / to school / I / meet / an old friend",
                correct_answer: "While I was walking to school, I met an old friend.",
                correct_answer_vi: "Trong khi tôi đang đi bộ đến trường, tôi gặp một người bạn cũ.",
                grammar_point: "While + S + was/were + V-ing, S + V2/ed"
            },
            {
                words: "He / listen / to music / and / she / do / her homework",
                correct_answer: "He was listening to music and she was doing her homework.",
                correct_answer_vi: "Anh ấy đang nghe nhạc và cô ấy đang làm bài tập.",
                grammar_point: "S + was/were + V-ing + and + S + was/were + V-ing (2 hành động song song)"
            },
            {
                words: "It / rain / heavily / when / we / leave / the cinema",
                correct_answer: "It was raining heavily when we left the cinema.",
                correct_answer_vi: "Trời đang mưa to khi chúng tôi rời rạp chiếu phim.",
                grammar_point: "S + was/were + V-ing + when + S + V2/ed"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: VERBS + TO INFINITIVE
    // =====================================================
    {
        topicId: 'verbs_to_infinitive',
        topicTitle: 'VERBS + TO INFINITIVE',
        exercises: [
            {
                words: "She / want / buy / a new dress / for the party",
                correct_answer: "She wants to buy a new dress for the party.",
                correct_answer_vi: "Cô ấy muốn mua một chiếc váy mới cho bữa tiệc.",
                grammar_point: "want + to V"
            },
            {
                words: "They / decide / move / to a bigger house",
                correct_answer: "They decided to move to a bigger house.",
                correct_answer_vi: "Họ quyết định chuyển đến nhà lớn hơn.",
                grammar_point: "decide + to V"
            },
            {
                words: "He / promise / help / me / with my homework",
                correct_answer: "He promised to help me with my homework.",
                correct_answer_vi: "Anh ấy hứa giúp tôi làm bài tập.",
                grammar_point: "promise + to V"
            },
            {
                words: "I / hope / travel / around the world / one day",
                correct_answer: "I hope to travel around the world one day.",
                correct_answer_vi: "Tôi hy vọng sẽ du lịch vòng quanh thế giới một ngày nào đó.",
                grammar_point: "hope + to V"
            },
            {
                words: "The teacher / ask / us / do / the exercises",
                correct_answer: "The teacher asked us to do the exercises.",
                correct_answer_vi: "Giáo viên yêu cầu chúng tôi làm bài tập.",
                grammar_point: "ask + O + to V"
            },
            {
                words: "My parents / allow / me / go / to the concert",
                correct_answer: "My parents allowed me to go to the concert.",
                correct_answer_vi: "Bố mẹ tôi cho phép tôi đi xem hòa nhạc.",
                grammar_point: "allow + O + to V"
            },
            {
                words: "She / refuse / lend / him / any money",
                correct_answer: "She refused to lend him any money.",
                correct_answer_vi: "Cô ấy từ chối cho anh ấy mượn tiền.",
                grammar_point: "refuse + to V"
            },
            {
                words: "We / plan / visit / our grandparents / next weekend",
                correct_answer: "We plan to visit our grandparents next weekend.",
                correct_answer_vi: "Chúng tôi dự định thăm ông bà vào cuối tuần tới.",
                grammar_point: "plan + to V"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: VERBS + V-ING
    // =====================================================
    {
        topicId: 'verbs_v_ing',
        topicTitle: 'VERBS + V_ING',
        exercises: [
            {
                words: "She / enjoy / read / books / in her free time",
                correct_answer: "She enjoys reading books in her free time.",
                correct_answer_vi: "Cô ấy thích đọc sách trong thời gian rảnh.",
                grammar_point: "enjoy + V-ing"
            },
            {
                words: "I / avoid / eat / too much sugar",
                correct_answer: "I avoid eating too much sugar.",
                correct_answer_vi: "Tôi tránh ăn quá nhiều đường.",
                grammar_point: "avoid + V-ing"
            },
            {
                words: "They / finish / do / the project / yesterday",
                correct_answer: "They finished doing the project yesterday.",
                correct_answer_vi: "Họ hoàn thành dự án hôm qua.",
                grammar_point: "finish + V-ing"
            },
            {
                words: "He / mind / open / the window / ?",
                correct_answer: "Does he mind opening the window?",
                correct_answer_vi: "Anh ấy có phiền mở cửa sổ không?",
                grammar_point: "mind + V-ing"
            },
            {
                words: "We / keep / practice / English / every day",
                correct_answer: "We keep practicing English every day.",
                correct_answer_vi: "Chúng tôi tiếp tục luyện tập tiếng Anh mỗi ngày.",
                grammar_point: "keep + V-ing"
            },
            {
                words: "She / consider / study / abroad / next year",
                correct_answer: "She is considering studying abroad next year.",
                correct_answer_vi: "Cô ấy đang cân nhắc việc du học năm tới.",
                grammar_point: "consider + V-ing"
            },
            {
                words: "I / suggest / go / to the park / this afternoon",
                correct_answer: "I suggest going to the park this afternoon.",
                correct_answer_vi: "Tôi đề nghị đi công viên chiều nay.",
                grammar_point: "suggest + V-ing"
            },
            {
                words: "He / deny / break / the vase",
                correct_answer: "He denied breaking the vase.",
                correct_answer_vi: "Anh ấy phủ nhận đã làm vỡ bình hoa.",
                grammar_point: "deny + V-ing"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: RELATIVE PRONOUNS
    // =====================================================
    {
        topicId: 'relative_pronouns',
        topicTitle: 'RELATIVE PRONOUNS (Đại từ quan hệ)',
        exercises: [
            {
                words: "The girl / who / sit / next to me / be / very friendly",
                correct_answer: "The girl who sits next to me is very friendly.",
                correct_answer_vi: "Cô gái ngồi cạnh tôi rất thân thiện.",
                grammar_point: "who: thay cho danh từ chỉ người (chủ ngữ)"
            },
            {
                words: "The book / which / I / borrow / from the library / be / interesting",
                correct_answer: "The book which I borrowed from the library is interesting.",
                correct_answer_vi: "Cuốn sách tôi mượn từ thư viện rất hay.",
                grammar_point: "which: thay cho danh từ chỉ vật"
            },
            {
                words: "The man / whose / car / be / stolen / report / to the police",
                correct_answer: "The man whose car was stolen reported to the police.",
                correct_answer_vi: "Người đàn ông bị mất xe đã báo cảnh sát.",
                grammar_point: "whose: thay cho sở hữu (của ai)"
            },
            {
                words: "The teacher / whom / we / respect / most / be / Ms. Lan",
                correct_answer: "The teacher whom we respect most is Ms. Lan.",
                correct_answer_vi: "Giáo viên mà chúng tôi kính trọng nhất là cô Lan.",
                grammar_point: "whom: thay cho danh từ chỉ người (tân ngữ)"
            },
            {
                words: "This / be / the house / that / my grandfather / build",
                correct_answer: "This is the house that my grandfather built.",
                correct_answer_vi: "Đây là ngôi nhà ông tôi xây.",
                grammar_point: "that: thay cho who/which trong mệnh đề xác định"
            },
            {
                words: "The city / which / we / visit / last summer / be / beautiful",
                correct_answer: "The city which we visited last summer was beautiful.",
                correct_answer_vi: "Thành phố chúng tôi ghé thăm mùa hè trước rất đẹp.",
                grammar_point: "which: thay cho danh từ chỉ vật (tân ngữ)"
            },
            {
                words: "The student / who / win / the prize / be / from class 9A",
                correct_answer: "The student who won the prize was from class 9A.",
                correct_answer_vi: "Học sinh đoạt giải đến từ lớp 9A.",
                grammar_point: "who: thay cho danh từ chỉ người (chủ ngữ)"
            },
            {
                words: "The woman / whose / daughter / study / abroad / be / my neighbor",
                correct_answer: "The woman whose daughter studies abroad is my neighbor.",
                correct_answer_vi: "Người phụ nữ có con gái du học là hàng xóm của tôi.",
                grammar_point: "whose + N: chỉ sở hữu"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: DEFINING RELATIVE CLAUSES
    // =====================================================
    {
        topicId: 'defining_relative_clauses',
        topicTitle: 'DEFINING RELATIVE CLAUSES (Mệnh đề quan hệ xác định)',
        exercises: [
            {
                words: "The boy / who / be / stand / over there / be / my brother",
                correct_answer: "The boy who is standing over there is my brother.",
                correct_answer_vi: "Cậu bé đang đứng ở kia là anh trai tôi.",
                grammar_point: "Mệnh đề xác định với who (không dùng dấu phẩy)"
            },
            {
                words: "I / like / the cake / which / my mom / make / yesterday",
                correct_answer: "I like the cake which my mom made yesterday.",
                correct_answer_vi: "Tôi thích chiếc bánh mẹ tôi làm hôm qua.",
                grammar_point: "Mệnh đề xác định với which"
            },
            {
                words: "The restaurant / that / we / go / to / last night / be / excellent",
                correct_answer: "The restaurant that we went to last night was excellent.",
                correct_answer_vi: "Nhà hàng chúng tôi đến tối qua rất tuyệt.",
                grammar_point: "Mệnh đề xác định với that"
            },
            {
                words: "The people / who / live / next door / be / very kind",
                correct_answer: "The people who live next door are very kind.",
                correct_answer_vi: "Những người sống bên cạnh rất tốt bụng.",
                grammar_point: "who + V: xác định danh từ chỉ người"
            },
            {
                words: "Do / you / know / the woman / who / be / talk / to the principal / ?",
                correct_answer: "Do you know the woman who is talking to the principal?",
                correct_answer_vi: "Bạn có biết người phụ nữ đang nói chuyện với hiệu trưởng không?",
                grammar_point: "who + be V-ing: mệnh đề xác định"
            },
            {
                words: "The movie / that / I / watch / last weekend / be / very scary",
                correct_answer: "The movie that I watched last weekend was very scary.",
                correct_answer_vi: "Bộ phim tôi xem cuối tuần trước rất đáng sợ.",
                grammar_point: "that: thay cho which trong mệnh đề xác định"
            },
            {
                words: "The dog / which / follow / me / home / be / very cute",
                correct_answer: "The dog which followed me home was very cute.",
                correct_answer_vi: "Con chó đi theo tôi về nhà rất dễ thương.",
                grammar_point: "which + V: xác định danh từ chỉ vật"
            },
        ]
    },

    // =====================================================
    // CHỦ ĐIỂM: NON-DEFINING RELATIVE CLAUSES
    // =====================================================
    {
        topicId: 'non_defining_relative_clauses',
        topicTitle: 'Non-defining relative clauses (Mệnh đề quan hệ không xác định)',
        exercises: [
            {
                words: "Ha Noi / which / be / the capital of Viet Nam / be / very crowded",
                correct_answer: "Ha Noi, which is the capital of Viet Nam, is very crowded.",
                correct_answer_vi: "Hà Nội, thủ đô của Việt Nam, rất đông đúc.",
                grammar_point: "N (riêng), which + V, V: mệnh đề không xác định dùng dấu phẩy"
            },
            {
                words: "My teacher / who / be / very strict / help / me / a lot",
                correct_answer: "My teacher, who is very strict, helps me a lot.",
                correct_answer_vi: "Giáo viên tôi, người rất nghiêm khắc, giúp tôi rất nhiều.",
                grammar_point: "N, who + V, V: không xác định, bổ sung thông tin"
            },
            {
                words: "The Mekong River / which / flow / through Viet Nam / be / very long",
                correct_answer: "The Mekong River, which flows through Viet Nam, is very long.",
                correct_answer_vi: "Sông Mê Kông, chảy qua Việt Nam, rất dài.",
                grammar_point: "N (riêng), which + V, V"
            },
            {
                words: "My sister / who / live / in Da Nang / visit / me / last week",
                correct_answer: "My sister, who lives in Da Nang, visited me last week.",
                correct_answer_vi: "Chị tôi, người sống ở Đà Nẵng, đến thăm tôi tuần trước.",
                grammar_point: "N, who + V, V2/ed: không xác định, bổ sung thông tin"
            },
            {
                words: "English / which / be / an international language / be / very useful",
                correct_answer: "English, which is an international language, is very useful.",
                correct_answer_vi: "Tiếng Anh, một ngôn ngữ quốc tế, rất hữu ích.",
                grammar_point: "N, which + V, V: bổ sung thông tin cho danh từ đã xác định"
            },
            {
                words: "Mr. Hung / whose / son / win / the competition / be / very proud",
                correct_answer: "Mr. Hung, whose son won the competition, is very proud.",
                correct_answer_vi: "Anh Hùng, con trai của anh ấy đoạt giải, rất tự hào.",
                grammar_point: "N, whose + N + V, V: sở hữu trong mệnh đề không xác định"
            },
            {
                words: "Ho Chi Minh City / which / be / the largest city / attract / many tourists",
                correct_answer: "Ho Chi Minh City, which is the largest city, attracts many tourists.",
                correct_answer_vi: "TP.HCM, thành phố lớn nhất, thu hút nhiều du khách.",
                grammar_point: "N (riêng), which + V, V: không xác định"
            },
        ]
    },

];
/**
 * Lấy bài tập từ ngân hàng theo topicId
 * 100% offline — không tốn API key
 */
export function getBuildingExercises(
    topicId: string,
    count: number = 10
): SentenceBuildingExercise[] | null {
    const bank = SENTENCE_BUILDING_BANK.find(b => b.topicId === topicId);
    if (!bank || bank.exercises.length === 0) return null;

    const shuffled = [...bank.exercises].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Danh sách topicId có bài tập trong ngân hàng
 */
export function getAvailableBuildingTopicIds(): string[] {
    return SENTENCE_BUILDING_BANK
        .filter(b => b.exercises.length > 0)
        .map(b => b.topicId);
}

/**
 * Đếm số câu trong ngân hàng cho 1 chủ điểm
 */
export function countBuildingExercises(topicId: string): number {
    const bank = SENTENCE_BUILDING_BANK.find(b => b.topicId === topicId);
    return bank?.exercises.length ?? 0;
}
