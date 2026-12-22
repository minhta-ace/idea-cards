// The "How to use" page. Each section: drawing (names from doodles.js), title, lines.
const GUIDE = {
  en: [
    { art: 'question bulb', title: 'What is this app?', lines: [
      'A thinking partner on cards. It guides you from a vague feeling, or no idea at all, to a small business idea you can test.',
      'It follows the five steps of design thinking: Empathize, Define, Ideate, Prototype and Test. Then you go round again with what you learned.'
    ] },
    { art: 'stairs flag', title: 'How to use it', lines: [
      'Start with an idea, or choose “Start from zero” and let step 1 help you find a problem.',
      'Take one card at a time. Write or draw the first thing that comes to mind.',
      'Stuck? Read the example, swap the question or move on. You can always come back.',
      'Leave the screen between steps. Talk to real people and bring back what you heard.',
      'Finish by reading your summary. Then choose one small action for the next day.'
    ] },
    { art: 'clock star', title: 'The best time of day', lines: [
      'When you feel fresh, often in the morning: Define and Test. They need clear judgement.',
      'When you feel relaxed or a little tired, often in the evening: Ideate. A wandering mind makes unusual connections.',
      'Around lunch or on your way somewhere: Empathize. People and their problems are all around you.',
      'Everyone is different. Try two different times this week and keep the one where answers come easily.'
    ] },
    { art: 'house pencil', title: 'Set up your space', lines: [
      'Clear a small area. Keep only this app, a drink, paper and a pen.',
      'Sit near a window or in soft light, if you can.',
      'Turn on Do Not Disturb. Tell people nearby that you need 25 minutes.',
      'For new ideas, change places: a café, a park bench or a slow walk.'
    ] },
    { art: 'heart thought', title: 'Set up the mood', lines: [
      'Take five slow breaths before the first card.',
      'Give yourself permission to write bad answers. Nobody is marking them.',
      'Begin with an easy or silly answer to warm up.',
      'If you feel stressed, draw instead of writing.'
    ] },
    { art: 'megaphone happy', title: 'Music to think with', music: true, lines: [
      'Choose music without words, so it does not compete with your own.',
      'Keep it quiet enough to forget it is there.',
      'Slow songs suit listening and choosing. Livelier songs suit ideas and making.',
      'If silence works better for you, use silence.'
    ] },
    { art: 'calendar clock', title: 'Try a 25-minute session', lines: [
      '3 minutes: tidy, breathe and start a song.',
      '15 minutes: answer 4 to 6 cards without correcting yourself.',
      '5 minutes: read your answers and mark the one that surprises you.',
      '2 minutes: write one thing to do or ask tomorrow.'
    ] }
  ],
  vi: [
    { art: 'question bulb', title: 'Ứng dụng này là gì?', lines: [
      'Một người bạn cùng suy nghĩ, dưới dạng những tấm thẻ. Nó dẫn bạn từ một cảm giác mơ hồ, hay chưa có gì cả, đến một ý tưởng kinh doanh nhỏ có thể thử nghiệm.',
      'Ứng dụng đi theo năm bước của tư duy thiết kế: Thấu cảm, Xác định, Lên ý tưởng, Tạo mẫu và Kiểm thử. Sau đó bạn làm thêm một vòng với những gì đã học được.'
    ] },
    { art: 'stairs flag', title: 'Cách sử dụng', lines: [
      'Bắt đầu với một ý tưởng, hoặc chọn “Bắt đầu từ số 0” để bước 1 giúp bạn tìm vấn đề.',
      'Làm từng thẻ một. Viết hoặc vẽ điều đầu tiên nảy ra trong đầu.',
      'Bí rồi? Xem ví dụ, đổi câu hỏi hoặc đi tiếp. Bạn luôn có thể quay lại.',
      'Rời màn hình giữa các bước. Nói chuyện với người thật và mang về những gì bạn nghe được.',
      'Kết thúc bằng việc đọc bản tóm tắt. Rồi chọn một việc nhỏ cho ngày hôm sau.'
    ] },
    { art: 'clock star', title: 'Thời điểm tốt nhất trong ngày', lines: [
      'Khi bạn tỉnh táo, thường là buổi sáng: Xác định và Kiểm thử. Hai bước này cần phán đoán rõ ràng.',
      'Khi bạn thư giãn hoặc hơi mệt, thường là buổi tối: Lên ý tưởng. Đầu óc lang thang dễ tạo ra những kết nối lạ.',
      'Giờ ăn trưa hoặc lúc đang di chuyển: Thấu cảm. Con người và vấn đề của họ ở ngay quanh bạn.',
      'Mỗi người mỗi khác. Tuần này hãy thử hai khung giờ và giữ lại khung giờ mà câu trả lời đến dễ dàng.'
    ] },
    { art: 'house pencil', title: 'Chuẩn bị không gian', lines: [
      'Dọn một góc nhỏ. Chỉ giữ lại ứng dụng này, một ly nước, giấy và bút.',
      'Nếu được, hãy ngồi gần cửa sổ hoặc nơi có ánh sáng dịu.',
      'Bật chế độ Không làm phiền. Báo với người xung quanh rằng bạn cần 25 phút.',
      'Khi cần ý tưởng mới, hãy đổi chỗ: quán cà phê, ghế đá công viên hoặc đi bộ thong thả.'
    ] },
    { art: 'heart thought', title: 'Chuẩn bị tâm trạng', lines: [
      'Hít thở chậm năm lần trước tấm thẻ đầu tiên.',
      'Cho phép mình viết câu trả lời dở. Không ai chấm điểm cả.',
      'Khởi động bằng một câu trả lời dễ hoặc ngớ ngẩn.',
      'Nếu thấy căng thẳng, hãy vẽ thay vì viết.'
    ] },
    { art: 'megaphone happy', title: 'Âm nhạc để suy nghĩ', music: true, lines: [
      'Chọn nhạc không lời, để nó không tranh chỗ với lời của bạn.',
      'Mở nhỏ đến mức bạn quên là đang có nhạc.',
      'Bài chậm hợp với lắng nghe và lựa chọn. Bài vui hơn hợp với tìm ý và bắt tay làm.',
      'Nếu im lặng hợp với bạn hơn, cứ để im lặng.'
    ] },
    { art: 'calendar clock', title: 'Thử một buổi 25 phút', lines: [
      '3 phút: dọn chỗ, hít thở và mở một bài nhạc.',
      '15 phút: trả lời 4 đến 6 thẻ mà không tự sửa mình.',
      '5 phút: đọc lại và đánh dấu câu trả lời khiến bạn bất ngờ.',
      '2 phút: viết một điều cần làm hoặc cần hỏi vào ngày mai.'
    ] }
  ]
};
