// Thinking tools for each step: well-known design methods as sheets with boxes to fill in.
// Each language has: name, what (one line), how (instructions), boxes: [label, prompt, example].
// Saved answers point to a tool by its id and to a box by its position, so do not rename ids or reorder boxes.
// cols: boxes per row. draw: open the drawing sheet first. timer: minutes. sparks: deal a random word from SPARKS.
const TOOLS = {
  empathize: [
    { id: 'aeiou', art: 'eye people', cols: 1,
      en: { name: 'AEIOU walk', what: 'Five things to notice in a real place.', how: 'Go somewhere real for 15 minutes. Only write what you see and hear. Guess later.', boxes: [
        ['Activities', 'What are people doing, step by step?', 'Queuing, checking the time, eating while typing.'],
        ['Environment', 'What is the place like? Space, light, noise, mood?', 'Small kitchen, bright light, everyone in a hurry.'],
        ['Interactions', 'Who talks to whom, or uses what? Where does it get stuck?', 'Two people ask who is next for the microwave.'],
        ['Objects', 'Which things do they use, carry, repair or ignore?', 'One microwave, sticky notes, empty snack bags.'],
        ['Users', 'Who is there? Who is missing?', 'Young staff. The managers never come down.']] },
      vi: { name: 'Đi và quan sát', what: 'Năm thứ cần để ý ở một nơi có thật.', how: 'Ra một nơi có thật, ngồi 15 phút. Chỉ ghi điều mắt thấy tai nghe, đoán để sau.', boxes: [
        ['Hoạt động', 'Mọi người đang làm gì, theo thứ tự nào?', 'Xếp hàng, xem đồng hồ, vừa ăn vừa gõ máy.'],
        ['Không gian', 'Chỗ đó thế nào? Rộng hay chật, sáng hay tối, ồn không?', 'Bếp nhỏ, đèn sáng, ai cũng vội.'],
        ['Tương tác', 'Ai nói chuyện với ai, ai dùng cái gì? Vướng ở đâu?', 'Hai người hỏi nhau ai đến lượt dùng lò vi sóng.'],
        ['Đồ vật', 'Họ dùng, mang theo, sửa hay bỏ quên thứ gì?', 'Một lò vi sóng, giấy nhớ, vỏ bim bim.'],
        ['Con người', 'Có những ai? Ai không có mặt?', 'Toàn nhân viên trẻ. Không thấy sếp nào xuống.']] } },
    { id: 'interview', art: 'speech question', cols: 1,
      en: { name: 'Story interview', what: 'Get real stories instead of polite opinions.', how: 'Ask about the past, not the future. Do not mention your idea. When they stop talking, wait three seconds.', boxes: [
        ['Warm up', 'Which easy question will you start with?', 'What does your normal Tuesday look like?'],
        ['Last time', 'Ask: “Tell me about the last time this happened.” What did they say?', 'Last Tuesday a meeting ran late, so she skipped lunch.'],
        ['Tell me more', 'Ask: “Why was that hard?” What came out?', 'She did not want to eat alone at 2 p.m.'],
        ['Already tried', 'Ask: “What have you tried?” Did they spend time or money?', 'Cooked on Sundays for three weeks. Paid for delivery twice.'],
        ['Best quote', 'Which sentence will you remember tomorrow?', '“I just want something decent without thinking.”']] },
      vi: { name: 'Hỏi chuyện', what: 'Nghe chuyện thật, không nghe lời khen xã giao.', how: 'Hỏi chuyện đã xảy ra, đừng hỏi “sau này”. Đừng kể ý tưởng của bạn. Họ ngừng nói thì chờ thêm ba giây.', boxes: [
        ['Mở đầu', 'Bạn sẽ hỏi câu dễ nào trước?', 'Một ngày thứ Ba bình thường của chị thế nào?'],
        ['Lần gần nhất', 'Hỏi: “Lần gần nhất gặp chuyện đó là thế nào?” Họ kể gì?', 'Thứ Ba vừa rồi họp quá giờ nên chị nhịn trưa.'],
        ['Hỏi thêm', 'Hỏi: “Khó ở chỗ nào?” Họ nói thêm điều gì?', 'Chị không muốn 2h chiều ngồi ăn một mình.'],
        ['Đã thử gì', 'Hỏi: “Chị thử cách nào chưa?” Họ có tốn công, tốn tiền không?', 'Nấu sẵn Chủ nhật được ba tuần. Đặt giao hai lần.'],
        ['Câu đáng nhớ', 'Câu nào đến mai bạn vẫn còn nhớ?', '“Chỉ muốn ăn cái gì tử tế mà không phải nghĩ.”']] } },
    { id: 'empathy', art: 'heart thought', cols: 2,
      en: { name: 'Empathy map', what: 'Says, thinks, does, feels: one person in four boxes.', how: 'Think of one real person: {who}. The interesting part is where two boxes disagree.', boxes: [
        ['Says', 'What do they say out loud?', '“I am too busy for lunch.”'],
        ['Thinks', 'What do they think but not say?', 'Everyone else seems to manage. Why not me?'],
        ['Does', 'What do they really do?', 'Eats crisps at the desk at 2 p.m.'],
        ['Feels', 'Which feelings come up, and when?', 'Rushed at noon, guilty at three.']] },
      vi: { name: 'Bản đồ thấu cảm', what: 'Nói, nghĩ, làm, cảm thấy: một người trong bốn ô.', how: 'Nghĩ đến đúng một người thật: {who}. Chỗ hay nhất là chỗ hai ô trái ngược nhau.', boxes: [
        ['Nói', 'Họ nói ra miệng điều gì?', '“Bận quá, làm gì có giờ ăn trưa.”'],
        ['Nghĩ', 'Họ nghĩ gì mà không nói?', 'Ai cũng lo được, sao mỗi mình không?'],
        ['Làm', 'Thực tế họ làm gì?', '2h chiều ngồi ăn bim bim tại bàn.'],
        ['Cảm thấy', 'Họ thấy thế nào, vào lúc nào?', 'Trưa thì cuống, 3h chiều thì áy náy.']] } },
    { id: 'journey', art: 'signpost flag', cols: 1,
      en: { name: 'Journey map', what: 'Follow the problem from start to finish.', how: 'Follow {who} through {problem}. In each box write what happens and add a face: happy, flat or sad.', boxes: [
        ['Before', 'What happens just before?', '11:45, still in a meeting, already hungry. :|'],
        ['It starts', 'What is the first sign of trouble?', '12:10, sees the long queue. :('],
        ['Worst moment', 'Where is the lowest point?', '12:25, gives up and buys crisps. :(('],
        ['Way out', 'How does it end today?', 'Eats at the desk while answering email. :|'],
        ['After', 'What is still there an hour later?', 'Sleepy, grumpy, hungry again at four. :(']] },
      vi: { name: 'Bản đồ hành trình', what: 'Đi theo câu chuyện từ đầu đến cuối.', how: 'Đi theo {who} khi gặp {problem}. Mỗi ô ghi chuyện gì xảy ra và thêm một khuôn mặt: vui, bình thường hoặc buồn.', boxes: [
        ['Ngay trước đó', 'Ngay trước đó có chuyện gì?', '11h45 vẫn đang họp, bụng đã đói. :|'],
        ['Bắt đầu', 'Dấu hiệu rắc rối đầu tiên là gì?', '12h10 thấy hàng dài. :('],
        ['Lúc tệ nhất', 'Lúc nào là tệ nhất?', '12h25 bỏ cuộc, mua gói bim bim. :(('],
        ['Kết thúc', 'Hiện giờ chuyện kết thúc ra sao?', 'Vừa ăn tại bàn vừa trả lời email. :|'],
        ['Sau đó', 'Một tiếng sau còn lại gì?', 'Buồn ngủ, cáu, 4h lại đói. :(']] } },
    { id: 'fivew', art: 'question list', cols: 2,
      en: { name: '5W1H', what: 'Who, what, when, where, why and how.', how: 'Answer fast with facts about {problem}. Leave a box empty if you do not know: that is your next question to ask.', boxes: [
        ['Who?', 'Who has it? Who does not?', 'People with 30-minute breaks. Not the managers.'],
        ['What?', 'What exactly goes wrong?', 'No good food within ten minutes.'],
        ['When?', 'When does it happen? When not?', 'Noon, Tuesday to Friday. Never on Monday.'],
        ['Where?', 'Where does it happen? Where not?', 'Office towers. Not near the market.'],
        ['Why?', 'Why does it matter to them?', 'It is the only break of the day.'],
        ['How?', 'How do they cope now?', 'Snacks, delivery or no lunch at all.']] },
      vi: { name: '5W1H', what: 'Ai, gì, khi nào, ở đâu, tại sao, thế nào.', how: 'Trả lời nhanh những điều bạn biết chắc về {problem}. Ô nào không biết thì để trống: đó là câu cần đi hỏi.', boxes: [
        ['Ai?', 'Ai gặp? Ai không gặp?', 'Người chỉ nghỉ 30 phút. Sếp thì không.'],
        ['Chuyện gì?', 'Chính xác là vướng ở đâu?', 'Đi bộ mười phút không có gì ngon.'],
        ['Khi nào?', 'Lúc nào có? Lúc nào không?', 'Trưa thứ Ba đến thứ Sáu. Thứ Hai thì không.'],
        ['Ở đâu?', 'Ở đâu có? Ở đâu không?', 'Các tòa văn phòng. Gần chợ thì không.'],
        ['Tại sao?', 'Sao chuyện này quan trọng với họ?', 'Cả ngày chỉ được nghỉ mỗi lúc đó.'],
        ['Thế nào?', 'Giờ họ xoay xở thế nào?', 'Ăn vặt, đặt giao hoặc nhịn.']] } }
  ],

  define: [
    { id: 'whys', art: 'stairs question', cols: 1,
      en: { name: '5 Whys', what: 'Dig from the symptom down to the cause.', how: 'Start with {problem}. Each answer becomes the next question. Stop when you reach something you can change.', boxes: [
        ['Why 1', 'Why does it happen?', 'She skips lunch because she runs out of time.'],
        ['Why 2', 'And why is that?', 'Her meetings run past noon.'],
        ['Why 3', 'And why is that?', 'Nobody protects the lunch hour.'],
        ['Why 4', 'And why is that?', 'Everyone thinks they are the only one who minds.'],
        ['Why 5', 'And why is that? Can you change this one?', 'No one has ever said it aloud. I can change that.']] },
      vi: { name: '5 lần hỏi “Tại sao?”', what: 'Đào từ phần ngọn xuống tận gốc.', how: 'Bắt đầu từ {problem}. Trả lời xong lại hỏi tiếp chính câu đó. Dừng khi gặp điều bạn thay đổi được.', boxes: [
        ['Lần 1', 'Tại sao lại có chuyện đó?', 'Chị nhịn trưa vì hết giờ.'],
        ['Lần 2', 'Tại sao lại thế?', 'Vì họp kéo dài qua 12h.'],
        ['Lần 3', 'Tại sao lại thế?', 'Vì không ai giữ giờ nghỉ trưa.'],
        ['Lần 4', 'Tại sao lại thế?', 'Vì ai cũng tưởng chỉ mình thấy phiền.'],
        ['Lần 5', 'Tại sao lại thế? Điều này bạn thay đổi được không?', 'Vì chưa ai nói ra. Chỗ này tôi làm được.']] } },
    { id: 'pov', art: 'person target', cols: 1,
      en: { name: 'Problem sentence', what: 'One person, one need, one surprising reason.', how: 'Fill in three boxes and read them as one sentence. If it could be about anybody, make it sharper.', boxes: [
        ['This person…', 'Who exactly? Add one detail.', 'Mai, an accountant with 30 minutes for lunch,'],
        ['needs a way to…', 'Use a verb, not a product.', 'eat well without deciding anything,'],
        ['because…', 'Which reason surprised you?', 'choosing tires her more than cooking does.']] },
      vi: { name: 'Câu vấn đề', what: 'Một người, một nhu cầu, một lý do bất ngờ.', how: 'Điền ba ô rồi đọc liền thành một câu. Nếu câu đó đúng với bất kỳ ai thì viết lại cho cụ thể hơn.', boxes: [
        ['Người này…', 'Chính xác là ai? Thêm một chi tiết.', 'Mai, kế toán, chỉ được nghỉ trưa 30 phút,'],
        ['cần…', 'Ghi việc họ muốn làm được, đừng ghi tên sản phẩm.', 'ăn ngon mà không phải chọn món,'],
        ['vì…', 'Lý do nào làm bạn bất ngờ?', 'chọn món còn mệt hơn nấu.']] } },
    { id: 'hmw', art: 'question arrows', cols: 1,
      en: { name: 'How might we…?', what: 'Turn one problem into five open questions.', how: 'Start every box with “How might we…”. Then mark the question that gives you the most ideas.', boxes: [
        ['Grow the good', 'What already works a little? Make it bigger.', 'How might we make every lunch feel like Friday lunch?'],
        ['Remove the bad', 'Take the worst part away completely.', 'How might we make lunch need no decision?'],
        ['Flip it', 'Turn the bad part into something good.', 'How might we make the queue the best part of the day?'],
        ['Question a rule', 'What does everyone accept without asking?', 'How might we have lunch when it is not noon?'],
        ['Borrow', 'What does this remind you of?', 'How might we make lunch arrive like the post?']] },
      vi: { name: 'Làm sao để…?', what: 'Biến một vấn đề thành năm câu hỏi mở.', how: 'Ô nào cũng bắt đầu bằng “Làm sao để…”. Xong thì đánh dấu câu làm bạn nảy ra nhiều ý nhất.', boxes: [
        ['Tăng cái hay', 'Có gì đang hơi ổn? Làm cho nó hay hơn nữa.', 'Làm sao để trưa nào cũng vui như trưa thứ Sáu?'],
        ['Bỏ cái dở', 'Bỏ hẳn phần tệ nhất.', 'Làm sao để ăn trưa mà không phải chọn gì?'],
        ['Lật ngược', 'Biến cái dở thành cái hay.', 'Làm sao để xếp hàng lại là lúc vui nhất trong ngày?'],
        ['Cãi lại thói quen', 'Có điều gì ai cũng cho là đương nhiên?', 'Làm sao để ăn trưa không cứ phải là 12h?'],
        ['Mượn ý', 'Chuyện này giống chuyện gì khác?', 'Làm sao để bữa trưa tự đến như thư đến hộp thư?']] } },
    { id: 'csd', art: 'shield question', cols: 1,
      en: { name: 'Know, guess, wonder', what: 'Separate facts from guesses.', how: 'Put everything you believe about {problem} into one of three boxes. Be strict: a feeling is a guess.', boxes: [
        ['I know', 'What did you see, count or hear yourself?', '18 people queue at noon. I counted.'],
        ['I guess', 'What do you believe without proof?', 'They would pay a little more to skip the queue.'],
        ['I wonder', 'What do you need to ask next?', 'Who decides where the team eats?']] },
      vi: { name: 'Biết, đoán, thắc mắc', what: 'Tách chuyện có thật ra khỏi chuyện mình đoán.', how: 'Xếp mọi điều bạn đang tin về {problem} vào ba ô. Nghiêm một chút nhé: “cảm thấy thế” là đoán.', boxes: [
        ['Tôi biết chắc', 'Bạn đã tận mắt thấy, đếm hoặc nghe điều gì?', '12h có 18 người xếp hàng. Tôi đã đếm.'],
        ['Tôi đoán', 'Bạn tin điều gì mà chưa có bằng chứng?', 'Họ chịu trả thêm một chút để không phải xếp hàng.'],
        ['Tôi thắc mắc', 'Bạn cần đi hỏi điều gì tiếp?', 'Ai là người quyết định cả phòng ăn ở đâu?']] } }
  ],

  ideate: [
    { id: 'crazy8', art: 'clock pencil', cols: 2, draw: true, timer: 8,
      en: { name: 'Crazy 8s', what: 'Eight sketches in eight minutes.', how: 'One quick sketch per minute. Stick figures are fine. The first ideas are usually the obvious ones, so keep going.', boxes: [
        ['1', 'The first thing you think of.', 'A person brings lunch at noon.'], ['2', 'Another way.', 'A fridge that opens at noon.'],
        ['3', 'For a child.', 'A lunch with a toy inside.'], ['4', 'With no money.', 'We take turns cooking.'],
        ['5', 'With magic.', 'Lunch falls from the ceiling.'], ['6', 'The opposite.', 'The food chooses you.'],
        ['7', 'Mix two of them.', 'Taking turns, plus a surprise.'], ['8', 'The strangest one.', 'A lunch cannon.']] },
      vi: { name: '8 ý trong 8 phút', what: 'Vẽ nhanh tám ý, mỗi ý một phút.', how: 'Mỗi phút vẽ một ý. Vẽ người que là được. Mấy ý đầu thường ai cũng nghĩ ra, nên cứ vẽ tiếp.', boxes: [
        ['1', 'Ý đầu tiên bạn nghĩ ra.', '12h có người mang cơm đến.'], ['2', 'Một cách khác.', 'Tủ lạnh đến 12h mới mở.'],
        ['3', 'Làm cho trẻ con.', 'Hộp cơm có đồ chơi bên trong.'], ['4', 'Không tốn đồng nào.', 'Thay phiên nhau nấu.'],
        ['5', 'Nếu có phép màu.', 'Cơm rơi từ trần nhà xuống.'], ['6', 'Làm ngược lại.', 'Món ăn chọn người.'],
        ['7', 'Trộn hai ý lại.', 'Thay phiên nấu, cộng thêm bất ngờ.'], ['8', 'Ý lạ nhất.', 'Đại bác bắn cơm.']] } },
    { id: 'scamper', art: 'scissors puzzle', cols: 2,
      en: { name: 'SCAMPER', what: 'Seven ways to twist an idea you already have.', how: 'Take {idea}, or anything that exists today, and change it in seven ways. Fill every box, even badly.', boxes: [
        ['Swap', 'Replace one part, person or place.', 'The customer cooks. I deliver.'],
        ['Combine', 'Join it with something else.', 'Lunch and a short walk.'],
        ['Adapt', 'What works elsewhere? Copy that.', 'A library card, but for lunch boxes.'],
        ['Change', 'Bigger, smaller, faster, slower?', 'Tiny lunches, three times a day.'],
        ['Other use', 'Who else could use it, and for what?', 'A welcome gift for new staff.'],
        ['Remove', 'Take out the part everyone expects.', 'No menu at all.'],
        ['Reverse', 'Change the order or the roles.', 'Pay first, then find out what it is.']] },
      vi: { name: '7 cách biến tấu', what: 'SCAMPER: bảy cách làm mới một ý có sẵn.', how: 'Lấy {idea}, hoặc bất cứ thứ gì đang có, rồi biến đổi theo bảy cách. Ô nào cũng ghi, dở cũng được.', boxes: [
        ['Thay', 'Thay một phần, một người hoặc một chỗ.', 'Khách nấu, tôi đi giao.'],
        ['Ghép', 'Ghép với một thứ khác.', 'Ăn trưa kèm đi dạo.'],
        ['Mượn', 'Chỗ khác làm gì hay? Bắt chước đi.', 'Thẻ thư viện, nhưng để mượn hộp cơm.'],
        ['Đổi cỡ', 'To hơn, nhỏ hơn, nhanh hơn, chậm hơn?', 'Suất tí hon, ngày ba lần.'],
        ['Dùng việc khác', 'Còn ai dùng được, để làm gì?', 'Quà chào nhân viên mới.'],
        ['Bỏ bớt', 'Bỏ thứ ai cũng nghĩ là phải có.', 'Không có thực đơn.'],
        ['Đảo ngược', 'Đổi thứ tự hoặc đổi vai.', 'Trả tiền trước, sau mới biết món.']] } },
    { id: 'worst', art: 'trash bulb', cols: 1,
      en: { name: 'Worst idea', what: 'Find terrible ideas, then turn them around.', how: 'Try hard to be bad. It is easier than being clever, and it takes the pressure off. Then flip what you found.', boxes: [
        ['Terrible idea', 'How could you make {problem} even worse?', 'A queue where you must sing to be served.'],
        ['Even worse', 'What would get you fired?', 'Serve only yesterday’s cold soup.'],
        ['Why so bad?', 'What exactly makes these ideas awful?', 'People feel watched, and they have no choice.'],
        ['Flip it', 'What is the exact opposite?', 'Nobody waits, and nobody is watched.'],
        ['The good idea', 'What can you use from that?', 'A quiet shelf: take your box and go.']] },
      vi: { name: 'Ý tưởng tệ nhất', what: 'Nghĩ ra ý thật tệ rồi lật ngược lại.', how: 'Cố nghĩ cho thật tệ. Dễ hơn nghĩ ý hay, mà đầu óc lại thoải mái. Xong thì lật ngược những gì bạn vừa ghi.', boxes: [
        ['Ý thật tệ', 'Làm thế nào để {problem} còn tệ hơn nữa?', 'Phải hát một bài mới được lấy cơm.'],
        ['Tệ hơn nữa', 'Ý nào làm bạn bị đuổi việc ngay?', 'Chỉ bán canh nguội từ hôm qua.'],
        ['Tệ ở đâu?', 'Chính xác điều gì làm các ý đó tệ?', 'Bị người khác nhìn, lại không được chọn.'],
        ['Lật ngược', 'Ngược hẳn lại thì là gì?', 'Không ai phải chờ, không ai bị nhìn.'],
        ['Ý hay', 'Từ đó bạn dùng được gì?', 'Một cái kệ yên tĩnh: lấy hộp cơm rồi đi.']] } },
    { id: 'spark', art: 'star question', cols: 1, sparks: true,
      en: { name: 'Random word', what: 'Let an unrelated word push you somewhere new.', how: 'Keep the word you get, even if it seems useless. Forcing a link is the whole exercise.', boxes: [
        ['It makes me think of…', 'Write five things about this word.', 'Umbrella: rain, shared, forgotten, opens fast, shade.'],
        ['The link', 'How is one of them like {problem}?', 'People share umbrellas. They could share lunch.'],
        ['The idea', 'What new idea comes out of that?', 'Bring one extra portion and swap it.']] },
      vi: { name: 'Từ ngẫu nhiên', what: 'Để một từ chẳng liên quan đẩy bạn đi hướng mới.', how: 'Ra từ nào giữ từ đó, dù thấy vô dụng. Cái hay nằm ở chỗ phải cố tìm mối liên hệ.', boxes: [
        ['Nó làm tôi nghĩ đến…', 'Ghi năm điều về từ này.', 'Cái ô: mưa, dùng chung, hay quên, mở nhanh, bóng mát.'],
        ['Mối liên hệ', 'Có điều nào giống với {problem} không?', 'Người ta đi chung ô. Vậy cũng ăn chung được.'],
        ['Ý mới', 'Từ đó ra được ý gì?', 'Mang thêm một phần để đổi với nhau.']] } },
    { id: 'borrow', art: 'eye arrows', cols: 1,
      en: { name: 'Borrow a brain', what: 'How would somebody very different solve it?', how: 'Pretend to be each of them for one minute. What would they do about {problem}?', boxes: [
        ['A five-star hotel', 'How would they make it feel special?', 'They remember what you liked last time.'],
        ['A game designer', 'How would they make it fun?', 'Collect all ten soups.'],
        ['Nature', 'Where does nature solve this?', 'Ants leave a trail to good food.'],
        ['Your grandmother', 'What would she say or do?', 'Cook a big pot and call everyone.'],
        ['Someone you admire', 'Who is it, and what would they try?', 'My old teacher would ask the shyest person first.']] },
      vi: { name: 'Mượn đầu người khác', what: 'Một người rất khác bạn sẽ làm thế nào?', how: 'Đóng vai mỗi người một phút. Họ sẽ làm gì với {problem}?', boxes: [
        ['Khách sạn 5 sao', 'Họ làm sao cho khách thấy mình đặc biệt?', 'Nhớ lần trước bạn thích món gì.'],
        ['Người làm trò chơi', 'Họ làm sao cho vui?', 'Sưu tập đủ mười món canh.'],
        ['Thiên nhiên', 'Ngoài thiên nhiên, chuyện này được giải quyết thế nào?', 'Kiến để lại dấu dẫn đến chỗ có đồ ăn.'],
        ['Bà của bạn', 'Bà sẽ nói gì, làm gì?', 'Nấu một nồi to rồi gọi cả nhà.'],
        ['Người bạn nể', 'Đó là ai? Họ sẽ thử cách nào?', 'Cô giáo cũ sẽ hỏi người ít nói nhất trước.']] } },
    { id: 'matrix', art: 'chart star', cols: 2,
      en: { name: 'Impact and effort', what: 'Choose with your eyes open.', how: 'Put each idea in one box. Start with “Do first”. Keep one bold idea from “Plan it”, so you do not only play safe.', boxes: [
        ['Do first', 'Helps a lot, easy to do.', 'Sell six boxes in the group chat.'],
        ['Plan it', 'Helps a lot, hard to do.', 'A shared kitchen for the building.'],
        ['Maybe later', 'Helps a little, easy to do.', 'A funny note in every box.'],
        ['Let it go', 'Helps a little, hard to do.', 'A full ordering app.']] },
      vi: { name: 'Lợi nhiều hay ít?', what: 'So lợi ích với công sức rồi hãy chọn.', how: 'Xếp mỗi ý vào một ô. Làm ô “Làm ngay” trước. Giữ lại một ý táo bạo ở ô “Lên kế hoạch” để không chỉ chọn cái an toàn.', boxes: [
        ['Làm ngay', 'Có ích nhiều, dễ làm.', 'Bán sáu hộp trong nhóm chat.'],
        ['Lên kế hoạch', 'Có ích nhiều, khó làm.', 'Bếp chung cho cả tòa nhà.'],
        ['Để sau', 'Có ích ít, dễ làm.', 'Mẩu giấy vui trong mỗi hộp.'],
        ['Bỏ qua', 'Có ích ít, khó làm.', 'Làm hẳn một cái app đặt món.']] } }
  ],

  prototype: [
    { id: 'storyboard', art: 'comic pencil', cols: 2, draw: true,
      en: { name: 'Storyboard', what: 'Draw the whole experience in six frames.', how: 'Draw {who} using {idea}. If you cannot draw a frame, that part is not clear yet.', boxes: [
        ['The trouble', 'Life before your idea.', 'Mai looks at the queue.'], ['Finding it', 'Where do they first see it?', 'A sign next to the lift.'],
        ['First try', 'What is the first thing they do?', 'Sends “YES” before ten.'], ['It works', 'What happens in the middle?', 'The box is at the desk at noon.'],
        ['The smile', 'When does it feel good?', 'Opens a hot lunch.'], ['Afterwards', 'What do they do or say next?', 'Tells Tom about it.']] },
      vi: { name: 'Truyện tranh sáu ô', what: 'Vẽ toàn bộ trải nghiệm trong sáu ô.', how: 'Vẽ {who} đang dùng {idea}. Ô nào không vẽ nổi thì chỗ đó bạn chưa nghĩ rõ.', boxes: [
        ['Rắc rối', 'Lúc chưa có ý tưởng của bạn.', 'Mai nhìn hàng người dài.'], ['Biết đến', 'Họ thấy nó lần đầu ở đâu?', 'Tờ giấy dán cạnh thang máy.'],
        ['Dùng thử', 'Việc đầu tiên họ làm là gì?', 'Nhắn “CÓ” trước 10h.'], ['Được việc', 'Ở giữa có gì diễn ra?', '12h hộp cơm có trên bàn.'],
        ['Nụ cười', 'Lúc nào họ thấy thích?', 'Mở hộp cơm nóng hổi.'], ['Sau đó', 'Rồi họ làm gì, nói gì?', 'Kể cho Tuấn nghe.']] } },
    { id: 'poster', art: 'megaphone star', cols: 1,
      en: { name: 'Paper poster', what: 'Sell it on one page before you build it.', how: 'Write the poster for {idea}. Show it to someone for five seconds, take it away and ask what they remember.', boxes: [
        ['Headline', 'What do they get? Up to eight words.', 'Lunch at noon. No queue. No thinking.'],
        ['For whom', 'Who should feel “this is for me”?', 'For everyone who eats at their desk.'],
        ['How it works', 'Three tiny steps.', '1. Send YES. 2. Pay. 3. Eat at noon.'],
        ['Why trust it', 'One honest reason.', 'Late? Then you do not pay.'],
        ['What to do now', 'One clear action.', 'Send YES before ten.']] },
      vi: { name: 'Tờ quảng cáo giấy', what: 'Thử bán trên một tờ giấy trước khi làm thật.', how: 'Viết tờ quảng cáo cho {idea}. Cho ai đó xem năm giây, cất đi rồi hỏi họ nhớ được gì.', boxes: [
        ['Câu to nhất', 'Họ được gì? Ngắn thôi, dưới mười chữ.', '12h có cơm. Không xếp hàng.'],
        ['Dành cho ai', 'Ai đọc xong sẽ thấy “đúng là mình”?', 'Cho những ai hay ăn tại bàn.'],
        ['Cách dùng', 'Ba bước thật ngắn.', '1. Nhắn CÓ. 2. Chuyển tiền. 3. 12h ăn.'],
        ['Sao nên tin', 'Một lý do thật lòng.', 'Đến muộn thì không lấy tiền.'],
        ['Làm gì bây giờ', 'Đúng một việc.', 'Nhắn CÓ trước 10h.']] } },
    { id: 'byhand', art: 'robot person', cols: 1,
      en: { name: 'Do it by hand', what: 'Be the machine yourself before you build one.', how: 'Serve one or two people by hand. You will learn what they need before you build anything. Be honest if they ask.', boxes: [
        ['They see', 'What does the customer see or touch?', 'A phone number and a menu for today.'],
        ['I do', 'What do you do in the background?', 'Read messages, write names on boxes, carry them up.'],
        ['I need', 'What must be ready the day before?', 'Six boxes, a bag and a list.'],
        ['I watch', 'What will you pay attention to?', 'What they ask me twice.']] },
      vi: { name: 'Làm bằng tay trước', what: 'Tự mình làm thay máy, khoan xây gì cả.', how: 'Tự tay phục vụ một hai người. Bạn sẽ biết họ cần gì trước khi làm thứ gì to. Ai hỏi thì cứ nói thật.', boxes: [
        ['Khách thấy', 'Khách nhìn thấy hoặc cầm cái gì?', 'Một số điện thoại và món của hôm nay.'],
        ['Tôi làm', 'Phía sau bạn làm những gì?', 'Đọc tin nhắn, ghi tên lên hộp, mang lên tận nơi.'],
        ['Tôi cần', 'Hôm trước phải chuẩn bị sẵn gì?', 'Sáu cái hộp, một cái túi, một danh sách.'],
        ['Tôi để ý', 'Bạn sẽ quan sát điều gì?', 'Câu nào họ phải hỏi lại hai lần.']] } },
    { id: 'plan', art: 'coin list', cols: 2,
      en: { name: 'One-page business', what: 'Your whole business in six small boxes.', how: 'One short line per box. It is a list of guesses, so mark the one that worries you most.', boxes: [
        ['Customer', 'Who is first?', 'Accountants on floors 3 to 5.'], ['Problem', 'What do you take away?', 'Queuing and choosing.'],
        ['Offer', 'What do they get?', 'One good lunch at noon.'], ['Reach', 'How do they find you?', 'A sign by the lift, a group chat.'],
        ['Money in', 'Who pays, for what?', 'Staff pay per box or per week.'], ['Money out', 'What costs you most?', 'Food, boxes, my time.']] },
      vi: { name: 'Kinh doanh trên một trang', what: 'Cả việc kinh doanh trong sáu ô nhỏ.', how: 'Mỗi ô một dòng ngắn. Tất cả mới là phỏng đoán, nên đánh dấu ô làm bạn lo nhất.', boxes: [
        ['Khách', 'Ai là người đầu tiên?', 'Kế toán tầng 3 đến tầng 5.'], ['Vấn đề', 'Bạn giúp họ bớt được gì?', 'Xếp hàng và chọn món.'],
        ['Bạn bán gì', 'Họ nhận được gì?', 'Một bữa trưa ngon lúc 12h.'], ['Tìm khách', 'Họ biết đến bạn ở đâu?', 'Tờ giấy cạnh thang máy, nhóm chat.'],
        ['Tiền vào', 'Ai trả, trả cho cái gì?', 'Nhân viên trả theo hộp hoặc theo tuần.'], ['Tiền ra', 'Tốn nhất là gì?', 'Đồ ăn, hộp, công của tôi.']] } },
    { id: 'premortem', art: 'warning shield', cols: 1,
      en: { name: 'Pre-mortem', what: 'Imagine it failed, then stop that from happening.', how: 'It is one year from now and {idea} has closed. It already happened. Write down why.', boxes: [
        ['What happened?', 'Tell the story of the failure.', 'People tried it once and went back to the canteen.'],
        ['First warning', 'What was the earliest sign?', 'In week two, only one person ordered again.'],
        ['Prevent it', 'What could you do this week to avoid it?', 'Sell two weeks in a row before renting a kitchen.']] },
      vi: { name: 'Tưởng tượng đã thất bại', what: 'Nghĩ trước lý do hỏng để tránh.', how: 'Một năm nữa, {idea} đã phải đóng cửa. Chuyện đã xảy ra rồi. Ghi lại vì sao.', boxes: [
        ['Đã có chuyện gì?', 'Kể lại vì sao hỏng.', 'Mọi người thử một lần rồi quay lại căng tin.'],
        ['Dấu hiệu đầu tiên', 'Điều gì đã báo trước sớm nhất?', 'Tuần thứ hai chỉ còn một người đặt lại.'],
        ['Cách tránh', 'Tuần này làm gì để không bị như thế?', 'Bán thử hai tuần liền rồi mới thuê bếp.']] } }
  ],

  test: [
    { id: 'testcard', art: 'flask list', cols: 1,
      en: { name: 'Test card', what: 'Write down what “it works” means before you test.', how: 'Test the guess that would hurt most if it were wrong. Fill this in first, then do not change the numbers.', boxes: [
        ['I believe that…', 'Which guess matters most?', 'People will pay before they see the food.'],
        ['To check it, I will…', 'What is the smallest test?', 'Offer Tuesday lunch to five colleagues.'],
        ['I will count…', 'Which action, not opinion?', 'How many pay before ten.'],
        ['I am right if…', 'Which number, by when?', 'At least three out of five by Tuesday.']] },
      vi: { name: 'Thẻ thử nghiệm', what: 'Ghi rõ thế nào là “được” trước khi thử.', how: 'Chọn điều mà nếu đoán sai thì hỏng hết. Điền xong rồi mới thử, và đừng sửa lại con số.', boxes: [
        ['Tôi tin rằng…', 'Điều bạn đoán nào quan trọng nhất?', 'Mọi người chịu trả tiền khi chưa thấy món.'],
        ['Để kiểm tra, tôi sẽ…', 'Cách thử nhỏ nhất là gì?', 'Mời năm đồng nghiệp đặt cơm thứ Ba.'],
        ['Tôi sẽ đếm…', 'Đếm việc họ làm, không đếm lời khen.', 'Bao nhiêu người trả tiền trước 10h.'],
        ['Tôi đúng nếu…', 'Con số nào, trước lúc nào?', 'Ít nhất ba trên năm người, trước thứ Ba.']] } },
    { id: 'fivesec', art: 'eye clock', cols: 1,
      en: { name: '5-second test', what: 'Is it clear at first sight?', how: 'Show your page, poster or sketch for five seconds. Hide it. Ask these questions and write their exact words.', boxes: [
        ['What was it?', 'Ask: “What do you think this is?”', '“Some kind of food delivery?”'],
        ['Who is it for?', 'Ask: “Who would use it?”', '“Office people, I guess.”'],
        ['What next?', 'Ask: “What would you do next?”', '“Look for the price.”'],
        ['So I will…', 'What will you make clearer?', 'Put “no queue” and the price in big letters.']] },
      vi: { name: 'Thử 5 giây', what: 'Nhìn qua có hiểu ngay không?', how: 'Cho xem trang web, tờ giấy hoặc hình vẽ trong năm giây rồi cất đi. Hỏi mấy câu này và ghi đúng lời họ nói.', boxes: [
        ['Đó là gì?', 'Hỏi: “Theo bạn đây là cái gì?”', '“Chắc là giao đồ ăn?”'],
        ['Cho ai?', 'Hỏi: “Ai sẽ dùng cái này?”', '“Chắc là dân văn phòng.”'],
        ['Rồi sao nữa?', 'Hỏi: “Tiếp theo bạn sẽ làm gì?”', '“Xem giá bao nhiêu.”'],
        ['Nên tôi sẽ…', 'Bạn sẽ làm rõ chỗ nào?', 'Viết to “không xếp hàng” và giá tiền.']] } },
    { id: 'grid', art: 'speech puzzle', cols: 2,
      en: { name: 'Feedback grid', what: 'Sort what you heard into four boxes.', how: 'Do this straight after each test, while you still remember. Write what people did and said, not what you hoped.', boxes: [
        ['Worked', 'What did they like or use again?', 'Lunch at noon exactly.'],
        ['Change', 'What annoyed or stopped them?', 'Not knowing if I got the payment.'],
        ['Questions', 'What did they ask?', 'Can I skip a week?'],
        ['New ideas', 'What did you think of?', 'Let people swap days.']] },
      vi: { name: 'Bốn ô góp ý', what: 'Xếp những gì nghe được vào bốn ô.', how: 'Làm ngay sau mỗi lần thử, lúc còn nhớ. Ghi điều họ làm và nói, đừng ghi điều bạn mong.', boxes: [
        ['Được', 'Họ thích gì, dùng lại cái gì?', 'Đúng 12h có cơm.'],
        ['Cần sửa', 'Điều gì làm họ bực hoặc dừng lại?', 'Không biết tôi nhận được tiền chưa.'],
        ['Câu hỏi', 'Họ hỏi gì?', 'Nghỉ một tuần được không?'],
        ['Ý mới', 'Bạn nghĩ ra thêm điều gì?', 'Cho mọi người đổi ngày với nhau.']] } },
    { id: 'learning', art: 'bulb loop', cols: 1,
      en: { name: 'Learning card', what: 'Turn a result into a decision.', how: 'Put your test card next to this one. Finish the last box before you start building again.', boxes: [
        ['I believed…', 'What was the guess?', 'People will pay before they see the food.'],
        ['I saw…', 'What really happened? Use numbers.', 'Three of five paid. Two asked for a photo first.'],
        ['So I learned…', 'What does it mean?', 'Trust is fine. They only want to see it.'],
        ['Now I will…', 'Keep going, change or stop?', 'Add a real photo and offer it to ten people.']] },
      vi: { name: 'Thẻ rút kinh nghiệm', what: 'Biến kết quả thành quyết định.', how: 'Đặt thẻ thử nghiệm bên cạnh để so. Điền xong ô cuối rồi hãy làm tiếp.', boxes: [
        ['Tôi đã tin…', 'Lúc đầu bạn đoán gì?', 'Mọi người chịu trả tiền khi chưa thấy món.'],
        ['Tôi thấy…', 'Thực tế ra sao? Ghi con số.', 'Ba trên năm người trả. Hai người hỏi xem ảnh.'],
        ['Nên tôi hiểu ra…', 'Điều đó nghĩa là gì?', 'Họ tin mình, chỉ là muốn nhìn thấy món.'],
        ['Giờ tôi sẽ…', 'Làm tiếp, đổi hay dừng?', 'Thêm ảnh thật rồi mời mười người.']] } }
  ]
};

// The tool that fits each question, by the question's position in questions.js.
const TOOL_FOR = {
  empathize: ['empathy', 'journey', 'interview', 'journey', 'fivew', 'interview', 'fivew', 'interview', 'empathy', 'fivew',
    'aeiou', 'empathy', 'empathy', 'interview', 'aeiou', 'fivew', 'journey', 'interview', 'interview', 'empathy',
    'fivew', 'aeiou', 'interview', 'fivew', 'aeiou', 'interview', 'aeiou', 'empathy', 'fivew', 'journey',
    'interview', 'interview', 'interview', 'aeiou', 'aeiou', 'journey', 'fivew', 'fivew', 'fivew', 'empathy'],
  define: ['pov', 'whys', 'whys', 'whys', 'pov', 'pov', 'csd', 'csd', 'hmw', 'pov',
    'csd', 'csd', 'csd', 'csd', 'csd', 'hmw', 'whys', 'hmw', 'pov', 'csd'],
  ideate: ['crazy8', 'worst', 'crazy8', 'borrow', 'scamper', 'borrow', 'scamper', 'scamper', 'borrow', 'borrow',
    'worst', 'scamper', 'spark', 'borrow', 'spark', 'spark', 'crazy8', 'matrix', 'matrix', 'matrix'],
  prototype: ['byhand', 'byhand', 'poster', 'storyboard', 'byhand', 'byhand', 'plan', 'poster', 'poster', 'plan',
    'plan', 'plan', 'premortem', 'poster', 'storyboard', 'storyboard', 'plan', 'premortem', 'byhand', 'byhand'],
  test: ['testcard', 'fivesec', 'testcard', 'testcard', 'grid', 'grid', 'fivesec', 'grid', 'grid', 'learning',
    'learning', 'grid', 'grid', 'learning', 'learning', 'grid', 'testcard', 'learning', 'learning', 'learning']
};

// Everyday things for the "Random word" tool. Both lists have the same order.
const SPARKS = {
  en: ['umbrella', 'bridge', 'candle', 'train', 'mirror', 'garden', 'ladder', 'pocket', 'kite', 'bell', 'river', 'button', 'nest', 'compass', 'bread', 'shadow', 'key', 'drum', 'boat', 'blanket', 'lighthouse', 'coin', 'balloon', 'recipe', 'rope', 'window', 'seed', 'traffic light', 'magnet', 'orchestra'],
  vi: ['cái ô', 'cây cầu', 'ngọn nến', 'tàu hỏa', 'cái gương', 'khu vườn', 'cái thang', 'túi áo', 'con diều', 'cái chuông', 'dòng sông', 'cái cúc áo', 'tổ chim', 'la bàn', 'bánh mì', 'cái bóng', 'chìa khóa', 'cái trống', 'con thuyền', 'cái chăn', 'ngọn hải đăng', 'đồng xu', 'bóng bay', 'công thức nấu ăn', 'sợi dây', 'cửa sổ', 'hạt giống', 'đèn giao thông', 'nam châm', 'dàn nhạc']
};
