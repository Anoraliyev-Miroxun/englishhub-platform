import { lesson } from './helpers.js';

const extra = [
  { title: 'IELTS — official test format', url: 'https://ielts.org/take-a-test/test-types/ielts-academic-test' },
  { title: 'Take IELTS (British Council) — free practice tests', url: 'https://takeielts.britishcouncil.org/take-ielts/prepare' },
  { title: 'LearnEnglish — B2 reading & listening', url: 'https://learnenglish.britishcouncil.org/' },
];
const S = ['cefr', 'egp', 'evp', 'ieltsOfficial', 'takeIelts'];
const TFNG = ['True', 'False', 'Not Given'];

export default [
  lesson({
    key: 'pre-ielts-01', title: 'Welcome to IELTS + Speaking Part 1', topic: 'IELTS format; Speaking Part 1', cefr: 'B1+ (Band 4.5–5)',
    grammar: 'Extending answers: because, so, although, for example',
    grammarNote: "IELTS 4 qismdan iborat: Listening (30 daqiqa, 40 savol), Reading (60 daqiqa, 40 savol), Writing (60 daqiqa, Task 1 + Task 2), Speaking (11–14 daqiqa, 3 qism). Speaking Part 1 da qisqa savollarga 2–3 gapdan iborat javob bering: javob + sabab + misol. \"Yes\" yoki \"No\" bilan to'xtab qolmang!",
    examples: ["Q: Do you like reading? A: Yes, I do, especially novels, because they help me relax. For example, I've just finished a book by Chingiz Aitmatov.", "Q: Is your hometown big? A: Not really. Although it's quite small, it's very green, so it's pleasant to live there."],
    vocab: [['hometown', 'tug\'ilgan shahar', 'My hometown is Termez.'], ['to be honest', 'rostini aytsam', 'To be honest, I prefer staying at home.'], ['especially', 'ayniqsa', 'I love fruit, especially apricots.'], ['these days', 'hozirgi kunlarda', 'These days I study a lot.'], ['it depends', 'vaziyatga bog\'liq', 'It depends on the weather.'], ['fluency', 'ravonlik', 'Fluency is one of the four speaking criteria.']],
    reading: {
      title: 'How IELTS Speaking is assessed',
      text: `In the IELTS Speaking test, candidates are assessed on four criteria, each worth 25% of the score. Fluency and Coherence measures how smoothly you speak and how logically you connect ideas. Lexical Resource refers to the range and accuracy of your vocabulary, including your ability to paraphrase. Grammatical Range and Accuracy looks at the variety of structures you use and how many errors you make. Finally, Pronunciation assesses how easy you are to understand. Examiners do not judge your opinions or your accent; a regional accent is acceptable as long as your speech is clear. The test is recorded, and it is a face-to-face conversation with a certified examiner.`,
      q: [['Each speaking criterion is worth 25% of the score.', TFNG, 0], ['Examiners give a lower score to candidates with a regional accent.', TFNG, 1, "Matnda aksent baholanmasligi aytilgan — demak False."], ['Most candidates find Pronunciation the most difficult criterion.', TFNG, 2, "Bu haqda matnda ma'lumot yo'q — Not Given."], ['The speaking test is recorded.', TFNG, 0]],
    },
    listening: {
      title: 'Speaking Part 1 — model answers',
      script: `Examiner: Let's talk about your studies. Are you a student or do you work? Candidate: I'm a student. I'm in my second year at the University of World Economy and Diplomacy, studying international relations. Examiner: Why did you choose this subject? Candidate: Well, I've always been interested in politics and other cultures, so it seemed like the perfect choice. Also, I'd like to work for an international organisation in the future. Examiner: What do you find most difficult about your studies? Candidate: Probably the amount of reading. We have to read hundreds of pages every week, although it's improved my English a lot.`,
      q: [['What year is the candidate in?', ['first', 'second', 'third', 'fourth'], 1], ['Why did the candidate choose the subject?', ['parents wanted it', 'interested in politics and cultures', 'easy to enter', 'good salary'], 1], ['What is most difficult?', ['exams', 'the amount of reading', 'the teachers', 'the timetable'], 1]],
    },
    writing: { prompt: 'Write answers (3 sentences each) to: 1) Where are you from? 2) Do you work or study? 3) What do you do in your free time? 4) Do you prefer mornings or evenings?', uz: "To'rtta Part 1 savoliga 3 gapdan javob yozing.", min: 120 },
    speaking: { prompt: 'IELTS Speaking Part 1: answer each question with 2–3 sentences.', uz: "Har bir savolga 2–3 gapdan iborat javob bering.", questions: ['Where is your hometown?', 'What do you like most about it?', 'Do you prefer reading books or watching films?', 'How often do you use the internet?'], seconds: 120 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-02', title: 'Listening Section 1: forms and details', topic: 'IELTS Listening — form completion', cefr: 'B1+ (Band 4.5–5)',
    grammar: 'Spelling, numbers, dates and addresses',
    grammarNote: "Listening 1-bo'limda odatda kundalik suhbat (mehmonxona bron qilish, ro'yxatdan o'tish) bo'ladi. Ism va manzillar harfma-harf aytiladi (spelling). Raqamlarga e'tibor: fifteen (15) va fifty (50) ni farqlang. Ko'pincha so'zlovchi fikrini o'zgartiradi: \"Tuesday — oh no, sorry, Wednesday\" — oxirgisini yozing!",
    examples: ['"That\'s J-O-H-N-S-O-N."', '"The 13th — no, sorry, the 30th of June."', '"My postcode is SW1 4PQ."'],
    vocab: [['reservation', 'bron', 'I would like to make a reservation.'], ['surname', 'familiya', "What's your surname?"], ['deposit', "oldindan to'lov", 'You need to pay a deposit.'], ['available', 'mavjud, bo\'sh', 'Is the room available?'], ['postcode', 'pochta indeksi', 'Can I have your postcode?'], ['membership', "a'zolik", 'Annual membership costs £200.']],
    reading: {
      title: 'Top tips for IELTS Listening',
      text: `The IELTS Listening test has four sections and you hear each recording only once. Before each section, you have time to read the questions — use it to predict the type of answer you need, for example a number, a name or a place. Pay attention to the word limit: if the instructions say "NO MORE THAN TWO WORDS", writing three words will be marked wrong, even if the meaning is correct. Spelling also matters; a misspelt word is counted as incorrect. In 2026 the paper-based test began to be replaced by IELTS on computer. You type your answers while you listen, and at the end you get only two minutes to check them.`,
      q: [['You can hear each recording twice.', TFNG, 1], ['Writing more words than the limit is marked wrong.', TFNG, 0], ['Misspelt answers receive half a mark.', TFNG, 1, 'Matnda "counted as incorrect" deyilgan.'], ['Computer-delivered tests are easier than paper tests.', TFNG, 2]],
    },
    listening: {
      title: 'Joining a sports centre',
      script: `Receptionist: Good morning, Riverside Sports Centre. How can I help? Caller: Hi, I'd like to join the gym. Receptionist: Of course. Can I have your full name? Caller: Yes, it's Nilufar Rashidova. That's R-A-S-H-I-D-O-V-A. Receptionist: And your date of birth? Caller: The 14th of March, 2001. Receptionist: Which membership would you like? We have standard at thirty-five pounds a month and premium at fifty pounds, which includes the swimming pool. Caller: I'll take the premium. Receptionist: Great. You can start on Monday — oh, sorry, the centre is closed on Monday for repairs, so Tuesday. Caller: Tuesday's fine.`,
      q: [["What is the caller's surname?", ['Rashidov', 'Rashidova', 'Rashidovna', 'Rasheedova'], 1], ['What is her date of birth?', ['4 March 2001', '14 March 2001', '14 May 2001', '40 March 2001'], 1], ['How much does her membership cost?', ['£35', '£50', '£15', '£85'], 1], ['When can she start?', ['Monday', 'Tuesday', 'Wednesday', 'next week'], 1]],
    },
    writing: { prompt: 'Write a short email to a language school asking for information about a summer course (dates, price, accommodation).', uz: "Til maktabiga yozgi kurs haqida ma'lumot so'rab email yozing.", min: 120 },
    speaking: { prompt: 'Role play: phone a hotel and make a reservation. Spell your name and give dates.', uz: "Rol o'yini: mehmonxonaga qo'ng'iroq qilib, joy bron qiling.", questions: ['Spell your full name.', 'What is your phone number?', 'When would you like to arrive and leave?'], seconds: 90 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-03', title: 'Reading: True, False or Not Given', topic: 'IELTS Reading — T/F/NG', cefr: 'B2 (Band 5–5.5)',
    grammar: 'Paraphrasing and synonyms',
    grammarNote: "IELTS Reading savollari matndagi so'zlarni aynan takrorlamaydi — sinonimlar va boshqacha ifodalar (paraphrase) ishlatadi. TRUE — matn bilan bir xil ma'no. FALSE — matnga zid. NOT GIVEN — matnda bu haqda ma'lumot yo'q. O'z bilimingizga emas, faqat matnga tayaning!",
    examples: ['Text: "The majority of residents" = Question: "Most people living there"', 'Text: "rose sharply" = "increased dramatically"', 'Text: "it is unclear whether..." → often NOT GIVEN'],
    vocab: [['the majority', "ko'pchilik", 'The majority of students passed.'], ['approximately', 'taxminan', 'Approximately 30% agreed.'], ['decline', 'kamaymoq', 'Sales declined last year.'], ['significant', 'sezilarli', 'There was a significant change.'], ['contrary to', '...ga zid ravishda', 'Contrary to popular belief, bats are not blind.'], ['estimate', 'baholamoq, taxmin qilmoq', 'Scientists estimate the age of the stone.']],
    reading: {
      title: 'The Great Silk Road',
      text: `The term "Silk Road" is relatively recent: it was made popular by the German geographer Ferdinand von Richthofen, who used it in 1877. In reality, it was not a single road but a vast network of trade routes connecting China with the Mediterranean, active from around the 2nd century BC until the 15th century. Although silk gave the network its name, merchants traded a wide range of goods, including spices, paper, glass and horses. Very few traders travelled the entire distance; instead, goods passed through many hands, and cities such as Samarkand and Bukhara grew wealthy as centres of exchange. Perhaps more important than goods were the ideas that travelled along these routes: religions, scientific knowledge and technologies such as papermaking spread from East to West.`,
      q: [['The name "Silk Road" was first used in ancient China.', TFNG, 1, 'Matnda bu atama nisbatan yangi ekani va uni nemis geografi 1877-yilda ommalashtirgani aytilgan.'], ['The Silk Road consisted of many routes.', TFNG, 0, '"a vast network of trade routes" = many routes.'], ['Silk was the most profitable product traded.', TFNG, 2, "Matnda foydasi haqida hech narsa yo'q."], ['Most merchants travelled from China to the Mediterranean.', TFNG, 1, '"Very few traders travelled the entire distance".'], ['Papermaking technology spread westward along the routes.', TFNG, 0]],
    },
    listening: {
      title: 'A short lecture on paraphrasing',
      script: `Today I want to give you a key strategy for the reading test: never look for exactly the same words. If the question says "The number of tourists fell", the passage might say "fewer visitors came" or "tourism declined". Underline the key words in the question, think of possible synonyms, then scan the text. And remember: if the passage says nothing about the idea, the answer is Not Given, even if you know it's true in real life.`,
      q: [['What does the speaker say about exact words?', ['Always look for them.', 'Never look for exactly the same words.', 'They appear in every question.', 'Ignore key words.'], 1], ['"The number of tourists fell" could be paraphrased as...', ['more visitors came', 'tourism declined', 'tourists were happy', 'prices fell'], 1], ['When is the answer Not Given?', ["when it's false in real life", 'when the passage says nothing about it', 'when it is difficult', 'when two answers are possible'], 1]],
    },
    writing: { prompt: 'Paraphrase these sentences in your own words: 1) Most young people use social media daily. 2) The cost of living has risen sharply. 3) Many students find maths difficult. Then write a paragraph about one of them.', uz: "Gaplarni o'z so'zlaringiz bilan qayta yozing, so'ng biri haqida paragraf yozing.", min: 120 },
    speaking: { prompt: 'Describe a historical place in your country and explain why it is important.', uz: "Mamlakatingizdagi tarixiy joyni tasvirlab, uning ahamiyatini tushuntiring.", questions: ['Do you like history?', 'Which historical place would you recommend to tourists?', 'Should children learn more history at school?'], seconds: 120 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-04', title: 'Writing Task 1: describing trends', topic: 'IELTS Writing Task 1 — line graphs', cefr: 'B2 (Band 5–5.5)',
    grammar: 'Language of change: rise, fall, peak, fluctuate + adverbs',
    grammarNote: "Task 1 da grafikni kamida 150 so'zda tasvirlaysiz (20 daqiqa). Tuzilishi: 1) Kirish — savolni paraphrase qiling; 2) Overview — eng asosiy tendensiya (MAJBURIY!); 3–4) Batafsil paragraflar raqamlar bilan. Fe'llar: increase/rise/grow, decrease/fall/drop, peak, remain stable, fluctuate. Ravishlar: sharply, dramatically, gradually, slightly, steadily.",
    examples: ['The number of tourists rose sharply from 2 million in 2017 to 6.7 million in 2019.', 'Overall, internet use increased significantly over the period.', 'There was a gradual decline in car sales.'],
    vocab: [['overall', 'umuman olganda', 'Overall, prices went up.'], ['peak', "eng yuqori nuqtaga yetmoq", 'Visitor numbers peaked in 2019.'], ['fluctuate', "o'zgarib turmoq", 'Prices fluctuated throughout the year.'], ['steadily', "barqaror (asta-sekin)", 'The population grew steadily.'], ['respectively', 'mos ravishda', 'The figures were 20% and 30% respectively.'], ['proportion', 'ulush', 'A large proportion of people own a car.']],
    reading: {
      title: 'Model answer: tourists visiting Uzbekistan (sample data)',
      text: `The line graph illustrates the number of international tourists who visited Uzbekistan between 2016 and 2024 (sample data for practice). Overall, visitor numbers increased considerably over the period, despite a dramatic drop in 2020. In 2016, approximately 2 million tourists came to the country. This figure rose steadily to about 2.7 million in 2017 and then grew sharply, peaking at around 6.7 million in 2019. In 2020, however, the number fell dramatically to just 1.5 million, which was the lowest point on the graph. After that, tourism recovered rapidly, reaching roughly 6.6 million in 2023 and continuing to grow to over 8 million by the end of the period.`,
      q: [['What does the overview say?', ['Numbers fell overall.', 'Numbers increased considerably despite a drop in 2020.', 'Numbers stayed stable.', 'Numbers fluctuated wildly.'], 1], ['When did the number peak before 2020?', ['2016', '2017', '2019', '2023'], 2], ['What was the lowest point?', ['2 million in 2016', '1.5 million in 2020', '2.7 million in 2017', '6.6 million in 2023'], 1], ['Which phrase is used to describe the 2020 change?', ['rose steadily', 'fell dramatically', 'remained stable', 'peaked'], 1]],
    },
    listening: {
      title: 'Examiner tips for Task 1',
      script: `Many candidates lose marks in Task 1 for one simple reason: they forget the overview. The overview is a sentence or two that describes the main trends without specific numbers. Another common mistake is giving opinions — Task 1 is a report, so never write "I think" or explain why something happened. Finally, don't try to describe every single number. Select the most important features, like the highest and lowest points, and compare them.`,
      q: [['What is the most common reason for losing marks?', ['bad spelling', 'forgetting the overview', 'writing too much', 'using numbers'], 1], ['What should you NOT include in Task 1?', ['numbers', 'comparisons', 'your opinion', 'an overview'], 2], ['What should you select?', ['every number', 'the most important features', 'only the last year', 'only the first year'], 1]],
    },
    writing: { prompt: 'IELTS Task 1: The number of mobile phone users in a country rose from 5 million in 2010 to 15 million in 2015, stayed stable until 2018, then rose sharply to 30 million in 2024. Write a report of at least 150 words.', uz: "Berilgan ma'lumotlar asosida 150+ so'zli Task 1 hisobotini yozing (overview'ni unutmang!).", min: 150, tips: ['Introduction (paraphrase)', 'Overview (asosiy tendensiya)', '2 ta batafsil paragraf'] },
    speaking: { prompt: 'Describe how something in your city has changed over the last ten years (prices, transport, buildings).', uz: "Shahringizda so'nggi 10 yilda nima o'zgardi?", questions: ['How has transport changed in your city?', 'Have prices gone up or down recently?', 'What will change in the next ten years?'], seconds: 120 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-05', title: 'Writing Task 2: opinion essays', topic: 'IELTS Writing Task 2 — agree/disagree', cefr: 'B2 (Band 5–5.5)',
    grammar: 'Linking words & cohesive devices',
    grammarNote: "Task 2 — kamida 250 so'z, 40 daqiqa. Opinion essay tuzilishi: 1) Kirish: mavzuni paraphrase + aniq pozitsiya (thesis). 2) Body 1: birinchi sabab + tushuntirish + misol. 3) Body 2: ikkinchi sabab + misol. 4) Xulosa: fikringizni qayta ta'kidlang. Bog'lovchilar: Firstly, Moreover, In addition, However, For instance, As a result, In conclusion.",
    examples: ['It is often argued that... I completely agree with this view.', 'Firstly, ... For instance, ...', 'In conclusion, although..., I believe that...'],
    vocab: [['argue', "ta'kidlamoq (dalil bilan)", 'Some people argue that homework is unnecessary.'], ['moreover', "bundan tashqari", 'Moreover, it saves time.'], ['benefit', 'foyda', 'There are many benefits.'], ['drawback', 'kamchilik', 'The main drawback is the cost.'], ['in my view', 'menimcha', 'In my view, education should be free.'], ['outweigh', 'ustun kelmoq', 'The advantages outweigh the disadvantages.']],
    reading: {
      title: 'Model essay: Should university education be free?',
      text: `Some people believe that university education should be free for all students, while others think students should pay for it. In my view, higher education should be free, because it benefits both individuals and society as a whole. Firstly, free education gives equal opportunities to talented young people from poor families. For instance, a gifted student from a rural area may not be able to afford tuition fees, and as a result the country loses a potential doctor or engineer. Secondly, a well-educated population helps the economy grow. Countries such as Germany, where university is largely free, have highly skilled workforces. However, critics argue that free education is expensive for the government. Although this is true, I believe the long-term benefits outweigh the costs. In conclusion, making university free is an investment in the future of the whole nation.`,
      q: [["What is the writer's opinion?", ['Students should pay.', 'Education should be free.', 'Only some subjects should be free.', 'The writer has no opinion.'], 1], ['What example supports the first reason?', ['a student from Germany', 'a gifted student from a rural area', 'a rich student', 'a teacher'], 1], ['How does the writer deal with the opposing view?', ['ignores it', 'accepts it is true but says benefits outweigh costs', 'agrees completely', 'changes opinion'], 1], ['Which word introduces a contrast?', ['Firstly', 'However', 'For instance', 'In conclusion'], 1]],
    },
    listening: {
      title: 'Planning your essay',
      script: `Before you start writing Task 2, spend five minutes planning. Read the question twice and underline the key words. Decide on your opinion and stick to it — changing your mind in the middle of the essay confuses the reader. Write down two main ideas and one example for each. Then you can write for thirty minutes and use the last five minutes to check grammar and spelling. Students who plan usually get higher scores for Coherence and Cohesion.`,
      q: [['How long should you spend planning?', ['1 minute', '5 minutes', '10 minutes', '20 minutes'], 1], ['What confuses the reader?', ['long sentences', 'changing your opinion in the middle', 'using examples', 'short paragraphs'], 1], ['How many main ideas should you write down?', ['one', 'two', 'four', 'five'], 1]],
    },
    writing: { prompt: 'IELTS Task 2: "Children should be allowed to use smartphones at school." To what extent do you agree or disagree? Write at least 250 words.', uz: "Task 2 insho: Bolalarga maktabda smartfondan foydalanishga ruxsat berish kerakmi? (250+ so'z)", min: 250, tips: ['Kirishda aniq pozitsiya bildiring', 'Har bir body paragrafda misol keltiring'] },
    speaking: { prompt: 'Give your opinion: Is it better to study at a university in your country or abroad?', uz: "Fikringizni ayting: o'z mamlakatingizda yoki chet elda o'qish yaxshiroqmi?", questions: ['What are the advantages of studying abroad?', 'What are the disadvantages?', 'Would you like to study abroad? Why?'], seconds: 120 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-06', title: 'Speaking Part 2: the long turn', topic: 'IELTS Speaking Part 2 — cue cards', cefr: 'B2 (Band 5–5.5)',
    grammar: 'Narrative tenses & descriptive language',
    grammarNote: "Part 2 da sizga kartochka beriladi, 1 daqiqa tayyorgarlik va 1–2 daqiqa gapirish kerak. Kartochkadagi barcha savollarni qamrab oling. Tayyorgarlik vaqtida faqat kalit so'zlarni yozing. Hikoya qilganda o'tgan zamonlardan to'g'ri foydalaning va his-tuyg'ularingizni tasvirlang: I felt..., What I remember most is...",
    examples: ["I'd like to talk about...", "What I remember most clearly is...", "The reason it was so special is that..."],
    vocab: [['memorable', 'esda qolarli', 'It was a memorable day.'], ['vividly', 'yaqqol', 'I vividly remember it.'], ['thrilled', 'juda xursand', 'I was absolutely thrilled.'], ['atmosphere', 'muhit', 'The atmosphere was amazing.'], ['look back', 'orqaga nazar solmoq', 'When I look back, I smile.'], ['unforgettable', 'unutilmas', 'It was an unforgettable trip.']],
    reading: {
      title: 'Model Part 2 answer: Describe a celebration you enjoyed',
      text: `I'd like to talk about my cousin's wedding, which took place in Fergana last September. It was held in a huge restaurant, and there were about four hundred guests — which is quite normal for an Uzbek wedding! What I remember most vividly is the moment when the bride and groom entered the hall and everyone started dancing to traditional music. The atmosphere was incredibly joyful. I was responsible for filming the event, so I was running around with a camera the whole evening. The reason it was so special for me is that my whole family, including relatives from Russia and Kazakhstan whom I hadn't seen for years, came together in one place. When I look back on it, I realise how important these traditions are for keeping families close.`,
      q: [['Where did the wedding take place?', ['Tashkent', 'Fergana', 'Russia', 'Kazakhstan'], 1], ['How many guests were there?', ['about 40', 'about 400', 'about 4,000', 'about 100'], 1], ['What was the speaker responsible for?', ['cooking', 'music', 'filming', 'decorating'], 2], ['Why was it special?', ['the food', 'the whole family came together', 'the music', 'it was his first wedding'], 1]],
    },
    listening: {
      title: 'How to use your one minute',
      script: `In Part 2 you get one minute to prepare. Don't write full sentences — there isn't time. Instead, write four or five key words for each point on the card. Then, when you speak, use them as a map. If you finish early, the examiner may wait, so add more details: describe your feelings, the people, the place. Aim to speak for the full two minutes. And don't worry if the examiner stops you — that's completely normal and doesn't affect your score.`,
      q: [['How long do you have to prepare?', ['30 seconds', '1 minute', '2 minutes', '5 minutes'], 1], ['What should you write while preparing?', ['full sentences', 'key words', 'nothing', 'a full essay'], 1], ['If the examiner stops you, it means...', ['you will lose marks', "it's normal and doesn't affect your score", 'you spoke badly', 'you must start again'], 1]],
    },
    writing: { prompt: 'Write your own Part 2 answer: "Describe a person who helped you. Who was it? How did they help? Why was it important?"', uz: "O'zingizning Part 2 javobingizni yozing: sizga yordam bergan inson haqida.", min: 180 },
    speaking: { prompt: 'Cue card: Describe a place you visited that you really liked. You should say: where it was, when you went there, what you did there, and explain why you liked it.', uz: "1 daqiqa tayyorlaning, so'ng 2 daqiqa gapiring.", questions: ['Where was it?', 'When did you go there?', 'What did you do there?', 'Why did you like it?'], seconds: 120 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-07', title: 'Reading: skimming and headings', topic: 'IELTS Reading — matching headings', cefr: 'B2 (Band 5.5)',
    grammar: 'Topic sentences and paragraph structure',
    grammarNote: "Matching Headings topshirig'ida har bir paragrafning ASOSIY fikrini topish kerak. Odatda asosiy fikr birinchi yoki ikkinchi gapda (topic sentence) bo'ladi. Skimming — matnni tez ko'z yugurtirib, umumiy ma'noni tushunish. Scanning — aniq ma'lumot (raqam, ism) izlash. Paragrafdagi bitta so'z sarlavhada bo'lgani uchun uni tanlamang — butun paragraf ma'nosiga qarang.",
    examples: ['Topic sentence: "Sleep plays a vital role in memory." → Heading: "The link between rest and remembering"', 'Distractor: a heading that matches one detail, not the main idea.'],
    vocab: [['vital', 'hayotiy muhim', 'Water is vital for life.'], ['consequently', 'natijada', 'Consequently, sales fell.'], ['crucial', 'hal qiluvchi', 'Timing is crucial.'], ['phenomenon', 'hodisa', 'It is a natural phenomenon.'], ['according to research', "tadqiqotlarga ko'ra", 'According to research, sleep improves memory.'], ['deprivation', 'mahrumlik', 'Sleep deprivation is dangerous.']],
    reading: {
      title: 'Why we need sleep',
      text: `A. For centuries, sleep was seen as a passive state in which the brain simply switched off. Modern research has completely changed this view. Scientists now know that the sleeping brain is highly active, performing tasks that are impossible while we are awake.

B. One of the most important of these tasks is the processing of memories. During deep sleep, information learned during the day is transferred from short-term to long-term memory. Students who sleep well after studying remember significantly more than those who stay up all night.

C. The consequences of not sleeping enough are serious. Even one night of poor sleep can reduce concentration and slow reaction times to the same level as drinking alcohol. In the long term, sleep deprivation is linked to heart disease, obesity and depression.

D. So how much sleep do we need? Most adults require seven to nine hours, while teenagers need between eight and ten. Yet surveys show that a large proportion of young people sleep far less, often because of late-night phone use.`,
      q: [['Best heading for paragraph A:', ['The dangers of sleeping too little', 'A changing understanding of sleep', 'Sleep needs by age', 'How memory works'], 1], ['Best heading for paragraph B:', ['Sleep and learning', 'Why students stay up late', 'Alcohol and sleep', 'Teenage habits'], 0], ['Best heading for paragraph C:', ['The benefits of deep sleep', 'Effects of insufficient sleep', 'Research methods', 'A passive state'], 1], ['Best heading for paragraph D:', ['Recommended amounts and reality', 'Phones are dangerous', 'Heart disease', 'The history of sleep research'], 0]],
    },
    listening: {
      script: `Student: I always run out of time in the reading test. Tutor: That's common. Do you read the whole passage first? Student: Yes, carefully, every word. Tutor: That's the problem. You have twenty minutes per passage. Skim it in two or three minutes — just the first sentence of each paragraph — then go to the questions. Scan for the specific information you need. You don't need to understand every word to get a high score.`,
      q: [["What is the student's problem?", ['low vocabulary', 'running out of time', 'bad spelling', 'nervousness'], 1], ['How long should you spend on each passage?', ['10 minutes', '20 minutes', '30 minutes', '60 minutes'], 1], ['What should you read when skimming?', ['every word', 'the first sentence of each paragraph', 'only the questions', 'the last paragraph'], 1]],
    },
    writing: { prompt: 'Write a 4-paragraph text about the advantages of reading books. Start each paragraph with a clear topic sentence.', uz: "Kitob o'qishning foydalari haqida 4 paragrafli matn yozing; har birini aniq topic sentence bilan boshlang.", min: 180 },
    speaking: { prompt: 'IELTS Part 3: discuss sleep and modern lifestyles.', uz: "Part 3 uslubidagi savollarga batafsil javob bering.", questions: ['Why do many young people not get enough sleep?', 'Should schools start later in the morning?', 'How has technology changed our daily routines?'], seconds: 120 },
    sources: S, extra,
  }),
  lesson({
    key: 'pre-ielts-08', title: 'Topic vocabulary: education & work', topic: 'IELTS topic vocabulary', cefr: 'B2 (Band 5.5)',
    grammar: 'Collocations (make a decision, gain experience, meet a deadline)',
    grammarNote: "Kollokatsiyalar — tabiiy ravishda birga keladigan so'zlar. IELTS'da Lexical Resource bahosini oshiradi. Masalan: make a decision (do a decision emas!), gain/get experience, meet a deadline, pursue a career, acquire knowledge, tuition fees, a heavy workload.",
    examples: ['She decided to pursue a career in medicine.', 'Internships help students gain practical experience.', 'I have a heavy workload this semester.'],
    vocab: [['pursue a career', 'kasb sari intilmoq', 'He wants to pursue a career in law.'], ['tuition fees', "o'qish to'lovi", 'Tuition fees are rising.'], ['gain experience', 'tajriba orttirmoq', 'Volunteering helps you gain experience.'], ['workload', 'ish hajmi', 'Teachers have a heavy workload.'], ['vocational', 'kasbiy (hunar)', 'Vocational training is useful.'], ['meet a deadline', "muddatga ulgurmoq", 'We worked all night to meet the deadline.']],
    reading: {
      title: 'Academic or vocational?',
      text: `In many countries, including Uzbekistan, there is strong social pressure on young people to go to university. A degree is often seen as the only path to a successful career. However, employers increasingly complain of a "skills gap": graduates may have theoretical knowledge but lack practical experience. Meanwhile, there is high demand for skilled technicians, electricians and IT specialists, many of whom are trained in vocational colleges. Some experts argue that vocational education should be given the same respect as academic study. In countries such as Switzerland, around two-thirds of teenagers choose apprenticeships, combining classroom learning with paid work in a company.`,
      q: [['What is the "skills gap"?', ['graduates lack practical experience', 'too many universities', 'low salaries', 'not enough teachers'], 0], ['What do some experts argue?', ['University should be free.', 'Vocational education deserves equal respect.', 'Everyone should go to university.', 'Apprenticeships are bad.'], 1], ['What proportion of Swiss teenagers choose apprenticeships?', ['one-third', 'half', 'about two-thirds', 'nearly all'], 2]],
    },
    listening: {
      script: `Interviewer: So, what made you choose engineering? Candidate: I've always enjoyed solving practical problems. During my second year I did an internship at a construction company, which helped me gain valuable experience. The workload was heavy and we often had to meet tight deadlines, but I learned a lot about working in a team. Eventually I'd like to pursue a career in renewable energy.`,
      q: [['When did the candidate do an internship?', ['first year', 'second year', 'after graduating', 'at school'], 1], ['What did the internship help with?', ['earning money', 'gaining valuable experience', 'finding friends', 'learning English'], 1], ['Which field does the candidate want to work in?', ['construction', 'renewable energy', 'IT', 'teaching'], 1]],
    },
    writing: { prompt: 'IELTS Task 2: "Some people think all young people should go to university, while others think vocational training is more useful." Discuss both views and give your opinion. (250+ words)', uz: "Ikki fikrni muhokama qilib, o'z fikringizni bildiring.", min: 250 },
    speaking: { prompt: 'Part 3: education and careers.', uz: "Ta'lim va kasb haqida Part 3 savollariga javob bering.", questions: ['Is it important to go to university to get a good job?', 'What skills will be important in the future?', 'Should students work while they study?'], seconds: 150 },
    sources: S, extra,
  }),
];
