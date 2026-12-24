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
    { art: 'puzzle star', title: 'Stuck? Use a tool', lines: [
      'Each card suggests a thinking tool, such as an empathy map, 5 Whys or Crazy 8s. Tap its name to open the sheet.',
      'Tap a box, then write or draw. The grey text is an example.',
      'To see every tool for a step, tap “Tools” at the top.',
      'You do not need them all. One tool per step is plenty.',
      'With friends? Fill in the boxes alone first, then compare. People get more ideas that way.'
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
    { art: 'question bulb', title: 'App này để làm gì?', lines: [
      'Để bạn nghĩ ra một ý tưởng kinh doanh, dù bây giờ trong đầu chưa có gì. App hỏi, bạn trả lời, từ từ mọi thứ rõ ra.',
      'Có năm bước: Thấu hiểu, Chọn vấn đề, Tìm ý tưởng, Làm mẫu, Thử nghiệm. Xong một vòng thì làm lại vòng nữa cho hay hơn.'
    ] },
    { art: 'stairs flag', title: 'Dùng thế nào?', lines: [
      'Có ý tưởng rồi thì ghi vào. Chưa có thì bấm “Chưa có ý tưởng”, bước 1 sẽ giúp bạn tìm.',
      'Mỗi lần một thẻ. Nghĩ ra gì trước thì viết hoặc vẽ cái đó.',
      'Bí thì xem ví dụ, đổi câu khác hoặc bỏ qua, lát quay lại.',
      'Đừng ngồi mãi với điện thoại. Đi hỏi người thật rồi về ghi tiếp.',
      'Cuối buổi đọc lại phần Tóm tắt, chọn một việc nhỏ để mai làm.'
    ] },
    { art: 'puzzle star', title: 'Bí quá? Dùng công cụ', lines: [
      'Thẻ nào cũng gợi ý một công cụ, như Bản đồ thấu cảm, 5 lần hỏi “Tại sao?” hay 8 ý trong 8 phút. Bấm vào tên là mở ra.',
      'Bấm vào một ô rồi viết hoặc vẽ. Chữ màu xám là ví dụ.',
      'Muốn xem hết công cụ của một bước thì bấm “Công cụ” ở trên cùng.',
      'Không cần dùng hết đâu. Mỗi bước một công cụ là đủ.',
      'Làm với bạn bè? Mỗi người tự điền trước rồi hãy so với nhau. Làm thế ra nhiều ý hơn.'
    ] },
    { art: 'clock star', title: 'Dùng lúc nào là hay nhất?', lines: [
      'Lúc tỉnh táo, thường là buổi sáng: Chọn vấn đề và Thử nghiệm, vì cần đầu óc rõ ràng.',
      'Lúc thảnh thơi, thường là buổi tối: Tìm ý tưởng. Đầu óc lan man mới hay ra ý lạ.',
      'Giờ ăn trưa hoặc lúc đi đường: Thấu hiểu. Quanh bạn toàn chuyện để ghi.',
      'Mỗi người mỗi khác. Thử hai khung giờ xem lúc nào bạn nghĩ dễ hơn.'
    ] },
    { art: 'house pencil', title: 'Chuẩn bị chỗ ngồi', lines: [
      'Dọn gọn một góc. Chỉ để điện thoại, cốc nước, giấy và bút.',
      'Có cửa sổ thì ngồi gần cửa sổ, không thì chọn chỗ đèn dịu.',
      'Tắt thông báo. Dặn mọi người cho bạn 25 phút.',
      'Bí ý tưởng thì đổi chỗ: ra quán cà phê, ghế đá, hoặc đi bộ một vòng.'
    ] },
    { art: 'heart thought', title: 'Cho đầu óc thoải mái', lines: [
      'Hít thở chậm năm cái rồi hãy mở thẻ đầu tiên.',
      'Trả lời dở cũng được. Có ai chấm điểm đâu.',
      'Cứ mở màn bằng một câu trả lời thật ngớ ngẩn cho vui.',
      'Đang căng thẳng thì cứ vẽ, không cần viết.'
    ] },
    { art: 'megaphone happy', title: 'Nghe nhạc gì?', music: true, lines: [
      'Nhạc không lời, để lời bài hát không chen vào đầu.',
      'Mở nho nhỏ, đến mức quên là đang mở nhạc.',
      'Nhạc chậm hợp lúc lắng nghe, lựa chọn. Nhạc vui hợp lúc nghĩ ý, bắt tay làm.',
      'Bạn thích yên tĩnh hơn thì không cần mở.'
    ] },
    { art: 'calendar clock', title: 'Thử làm 25 phút xem', lines: [
      '3 phút: dọn chỗ, hít thở, mở nhạc.',
      '15 phút: trả lời 4 đến 6 thẻ, viết một mạch, đừng sửa.',
      '5 phút: đọc lại, đánh dấu câu nào làm bạn bất ngờ.',
      '2 phút: ghi một việc để mai làm hoặc mai hỏi.'
    ] }
  ]
};
